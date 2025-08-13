import {
    createContext,
    useContext,
    useState,
    ReactNode,
    useCallback,
    useEffect
} from "react";
import { ISlotPopulated } from "../../../functions/src/models/Slot.ts";
import { formatHour } from "@/utils/dateFormat.ts";
import { IUser } from "../../../functions/src/models/User.ts";
import { useUserContext } from "@/provider/UserProvider.tsx";
import slotsService from "@/services/slots";
import { IGroup } from "../../../functions/src/models/Group.ts";
import { toast } from "react-toastify";

interface SelectionContextValue {
    isSelecting: boolean;
    selectedItems: IUser[];
    selectedSlot?: ISlotPopulated;
    startSelecting: () => void;
    cancelSelection: () => void;
    validateSelection: () => void;
    toggleSelection: (item: IUser) => void;
    slotHour: string;
    date: string;
    createSlot: () => void;
    isPending: boolean;
    togglePublic: () => void;
    isPublic: boolean;
    toggleGroupSelection: (group: IGroup) => void;
    groups: IGroup[];
    setGroups: (groups: IGroup[]) => void;
    isLoggedUserOwner: boolean;
}

/**
 * Créer un contexte (vide au départ).
 * On passera la value dans le provider.
 */
const SelectionContext = createContext<SelectionContextValue | undefined>(undefined);

/**
 * Provider qui gère la sélection.
 */
export const SelectionProvider = ({
                                      land,
                                      slotHour,
                                      date,
                                      slots,
                                      children
                                  }: {
    land: string;
    slotHour: string;
    date: string;
    slots: ISlotPopulated[];
    children: ReactNode;
}) => {
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectedItems, setSelectedItems] = useState<IUser[]>([]);
    const [selectedSlot, setSelectedSlot] = useState<ISlotPopulated | undefined>(undefined);
    const [previousSelection, setPreviousSelection] = useState<IUser[]>([]);
    const [isPublic, setIsPublic] = useState(false);
    const [groups, setGroups] = useState<IGroup[]>([]);
    const { mutate, isPending } = slotsService.useCreateSlot(land, date);
    const [isLoggedUserOwner, setIsLoggedUserOwner] = useState(false);
    const { user } = useUserContext();

    useEffect(() => {
        const foundSlot = slots.find(slot => formatHour(slot.startHour) === slotHour);
        setSelectedSlot(foundSlot);
        setIsPublic(foundSlot?.openToPublic || false);
        setIsLoggedUserOwner(foundSlot?.playerInitiator?._id === user?._id);
        setSelectedItems(foundSlot ? foundSlot.playerSelection : []);
    }, [date, slotHour, slots, user]);

    const toggleSelection = (item: IUser) => {
        if (user?._id === item._id) return;

        if (selectedItems.includes(item)) {
            setSelectedItems(selectedItems.filter(i => i !== item));
        } else {
            setSelectedItems([...selectedItems, item]);
        }
    };

    // Démarre la sélection, en sauvegardant la sélection actuelle
    const startSelecting = useCallback(() => {
        if (isPending) return;
        setPreviousSelection(selectedItems);
        setIsSelecting(true);
    }, [selectedItems, isPending]);

    // Annule la nouvelle sélection et restaure l'ancienne
    const cancelSelection = useCallback(() => {
        if (isPending) return;
        setSelectedItems(previousSelection);
        setIsSelecting(false);
    }, [previousSelection, isPending]);

    // Valide la nouvelle sélection (on reste avec selectedItems)
    const validateSelection = useCallback(() => {
        setIsSelecting(false);
    }, []);

    // Nettoyage automatique des groupes dont aucun membre n'est sélectionné
    useEffect(() => {
        setGroups(prevGroups =>
            prevGroups.filter(group =>
                group.users.some(u => selectedItems.some(item => item._id === u._id))
            )
        );
    }, [selectedItems]);

    // Type guard pour vérifier qu'un objet est un IUser "peuplé"
    const isPopulatedUser = (u: any): u is IUser => {
        return u && typeof u === "object" && "firstName" in u && "lastName" in u && "email" in u;
    };

    const isSameId = (id1: any, id2: any): boolean => {
        return String(id1) === String(id2);
    };

    const toggleGroupSelection = (group: IGroup) => {
        if (groups.some(g => isSameId(g._id, group._id))) {
            // Si le groupe est déjà sélectionné, on le retire et on enlève ses membres de la sélection.
            setGroups(prevGroups => prevGroups.filter(g => !isSameId(g._id, group._id)));
            setSelectedItems(prevItems =>
                prevItems.filter(item =>
                    // On garde l'item s'il n'est pas présent dans group.users
                    !group.users.some(u => {
                        const userId = typeof u === "string" ? u : u._id?.toString();
                        return isSameId(userId, item._id);
                    })
                )
            );
        } else {
            // Sinon, on ajoute le groupe et on ajoute ses membres à la sélection,
            // sans doublons et en excluant l'utilisateur connecté.
            setGroups(prevGroups => [...prevGroups, group]);
            setSelectedItems(prevItems => {
                // Conversion explicite du tableau group.users en unknown, puis filtrage
                const newUsers = (group.users as unknown as any[])
                    .filter(u => isPopulatedUser(u))
                    .filter(u => {
                        const userId = typeof u === "string" ? u : u._id?.toString();
                        return (
                            !isSameId(userId, user?._id) &&
                            !prevItems.some(existing => isSameId(existing._id, userId))
                        );
                    }) as IUser[];
                return [...prevItems, ...newUsers];
            });
        }
    };


    const handleCreateSlot = () => {
        if(user?.isUserInAPendingSlot && !isLoggedUserOwner) {
            toast.info("Vous avez déjà un créneau en attente.");
            return;
        }

        if (isPending) return;
        if (selectedItems.length === 0) {
            toast.info("Veuillez sélectionner au moins un joueur.");
            return;
        }
        const foundSlot = slots.find(slot => formatHour(slot.startHour) === slotHour);
        if (foundSlot) {
            const updatedSlot = {
                ...foundSlot,
                playerSelection: selectedItems,
                openToPublic: isPublic,
            };
            mutate(updatedSlot);
        }
    };

    const togglePublic = () => {
        if (selectedSlot?.playerInitiator && user?._id !== selectedSlot?.playerInitiator._id) return;
        setIsPublic(!isPublic);
    };

    const value: SelectionContextValue = {
        isSelecting,
        selectedItems,
        selectedSlot,
        startSelecting,
        cancelSelection,
        validateSelection,
        toggleSelection,
        slotHour,
        date,
        createSlot: handleCreateSlot,
        isPending,
        togglePublic,
        isPublic,
        toggleGroupSelection,
        groups,
        setGroups,
        isLoggedUserOwner,
    };

    return (
        <SelectionContext.Provider value={value}>
            {children}
        </SelectionContext.Provider>
    );
};

/**
 * Hook pour consommer facilement le contexte dans un sous-composant.
 */
export const useSelectionContext = () => {
    const context = useContext(SelectionContext);
    if (context === undefined) {
        throw new Error("useSelectionContext must be used within a SelectionProvider");
    }
    return context;
};