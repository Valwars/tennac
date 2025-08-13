import React from "react";
import { useSelectionContext } from "@/hooks/useSelection.tsx";
import PlayersSelection from "@/components/Slot/PlayersSelection.tsx";
import { CheckCircle, CirclePlus, Loader2 } from "lucide-react";
import IconButton from "@/components/IconButton/IconButton.tsx";
import DisplayUserFavorites from "@/components/Users/Favorites/DisplayUserFavorites.tsx";
import GroupsSelector from "@/components/Slot/GroupsSelector.tsx";
import SimpleSearchPlayers from "@/components/Users/SimpleSearchPlayers.tsx";
import { useUserContext } from "@/provider/UserProvider.tsx";
import slotsService from "@/services/slots";
import {Link} from "react-router-dom";
import {toast} from "react-toastify";
import OpenCloseSwitch from "@/components/SlotOpenCloseSwitch/OpenCloseSwitch.tsx";

const SlotForm: React.FC = () => {
    const { user } = useUserContext();
    const {
        isLoggedUserOwner,
        selectedSlot,
        isPending,
        createSlot,
        selectedItems,
        slotHour,
        date,
        startSelecting,
        isSelecting,
        cancelSelection,
        toggleSelection,
        validateSelection,
        isPublic
    } = useSelectionContext();

    // Vérifie si l'utilisateur connecté est déjà présent dans la sélection
    const isUserSelected = user
        ? selectedItems.some((item) => item._id === user._id)
        : false;


    const leaveSlot = slotsService.useLeaveSlot();

    const handleLeaveSlot = () => {
        if (selectedSlot && !leaveSlot.isPending) {
            if (window.confirm("Voulez-vous vraiment quitter la réservation ?")) {
                leaveSlot.mutate(selectedSlot._id as string);
            }
        }
    }

    const joinSlot = slotsService.useJoinSlot();
    const handleAskToJoin = () => {
        if (selectedSlot && !joinSlot.isPending) {
            const key = `askToJoin_${selectedSlot._id}`;
            const lastRequest = localStorage.getItem(key);
            const now = new Date().getTime();
            const fourHoursInMs = 4 * 60 * 60 * 1000; // 4 heures en millisecondes

            // Si une demande a été faite il y a moins de 4 heures, on ne fait rien.
            if (lastRequest && now - parseInt(lastRequest, 10) < fourHoursInMs) {
                toast.info("Vous devez attendre avant de faire une nouvelle demande.");
                return;
            }

            // Sinon, on enregistre le timestamp de la demande et on lance la mutation
            localStorage.setItem(key, now.toString());
            joinSlot.mutate(selectedSlot._id as string);
        }
    };
    const cancelSlot = slotsService.useCancelSlot(selectedSlot?._id as string, selectedSlot?.day.toString() || "");
    const handleCancelSlot = () => {
        if (selectedSlot && !cancelSlot.isPending) {
            if (window.confirm("Voulez-vous vraiment annuler la réservation ?")) {

                cancelSlot.mutate(selectedSlot._id as string);
            }
        }
    }
    return (
        <div>
            {!isSelecting ? (
                <>

                    <div className="ml-auto w-fit lex flex-row gap-2 items-center">
                        <OpenCloseSwitch  />
                    </div>
                    <h3 className="font-bold text-2xl mt-6">
                        Réservation le <span className="text-primary">{date}</span> à{" "}
                        <span className="text-primary">{slotHour}</span> avec,
                    </h3>


                    <PlayersSelection />

                    {user ? (
                        <>
                            {isLoggedUserOwner || !selectedSlot?.playerInitiator ? (
                                // Afficher les boutons si l'utilisateur est propriétaire
                                // OU si le créneau n'a pas encore de playerInitiator (non réservé)
                                <div className="flex flex-wrap gap-2 w-fit mx-auto">
                                    {isLoggedUserOwner &&
                                        <IconButton
                                            onClick={handleCancelSlot}
                                            className="mx-auto font-semibold border  border-red-400 text-red-400 rounded-md px-4 py-3 mt-4 "
                                        >
                                            {cancelSlot.isPending ? (
                                                <Loader2 className="animate-spin" />
                                            ) : (
                                               "Annuler la réservation"
                                            )}
                                        </IconButton>
                                    }
                                    <IconButton
                                        onClick={startSelecting}
                                        className="mx-auto font-semibold border border-primary rounded-md px-4 py-3 mt-4 bg-primary text-white"
                                    >
                                        <CirclePlus />
                                        Gérer les joueurs
                                    </IconButton>
                                    <IconButton
                                        onClick={createSlot}
                                        className="mx-auto font-semibold border border-tag rounded-md px-4 py-3 mt-4 bg-tag text-white"
                                    >
                                        {isPending ? (
                                            <Loader2 className="animate-spin" />
                                        ) : (
                                            <>
                                                <CheckCircle />
                                                {!selectedSlot?.playerInitiator  ? "Réserver" :"Modifier le créneau"}
                                            </>
                                        )}
                                    </IconButton>
                                </div>
                            ) : (
                                // L'utilisateur est connecté, n'est pas propriétaire, et le créneau a un initiator
                                selectedSlot  && (
                                    isUserSelected ? (
                                        // L'utilisateur fait déjà partie de la sélection : bouton "Quitter la réservation"
                                        <div className="flex flex-wrap gap-2 w-fit mx-auto">
                                            <IconButton
                                                onClick={() => handleLeaveSlot()}
                                                className="mx-auto font-semibold border  border-red-400 text-red-400 rounded-md px-4 py-3 mt-4 "
                                            >
                                                {leaveSlot.isPending ? <Loader2 className={"animate-spin"} /> :  "Quitter la réservation"}
                                            </IconButton>
                                        </div>
                                    ) : (!user.isUserInAPendingSlot && isPublic )&& (
                                        // Sinon, bouton "Demander à rejoindre"
                                        <div className="flex flex-wrap gap-2 w-fit mx-auto">
                                            <IconButton
                                                onClick={() => handleAskToJoin()}
                                                className="mx-auto font-semibold border border-tag rounded-md px-4 py-3 mt-4 bg-tag text-white"
                                            >
                                                {joinSlot.isPending ? (
                                                    <Loader2 className="animate-spin" />
                                                ) : (
                                                    "Demander à rejoindre"
                                                )}
                                            </IconButton>
                                        </div>
                                    )
                                )
                            )}
                        </>
                    ) : (   <div className="flex flex-wrap gap-2 w-fit mx-auto">
                        <Link
                            to={"/signin"}
                            className="mx-auto !font-semibold border border-tag rounded-md px-4 py-3 mt-4 bg-tag text-white"
                        >
                           Se connecter
                        </Link>
                    </div>)}
                </>
            ) : (
                // Mode sélection : affichage de la sélection, groupes, favoris, recherche
                <>
                    <div className="flex flex-col gap-10">
                        <div>
                            <h2 className="mt-6 font-bold">Sélection des joueurs</h2>
                            <PlayersSelection />
                            <div className="flex flex-row gap-2 justify-center mt-3">
                                <button
                                    onClick={cancelSelection}
                                    className="border border-gray-100 rounded-md px-4 py-3 mt-4 bg-gray-100"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={validateSelection}
                                    className="border border-primary rounded-md px-4 py-3 mt-4 bg-primary text-white"
                                >
                                    Sauvegarder
                                </button>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-semibold text-xl">Vos groupes</h3>
                            <GroupsSelector />
                        </div>

                        <div>
                            <h3 className="font-semibold text-xl">Joueurs favoris</h3>
                            <DisplayUserFavorites
                                selectedUsers={selectedItems}
                                handleSelectUser={toggleSelection}
                            />
                        </div>

                        <div>
                            <h3 className="font-semibold text-xl">Recherche de joueurs</h3>
                            <SimpleSearchPlayers
                                selectedUsers={selectedItems}
                                handleSelectUser={toggleSelection}
                            />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default SlotForm;