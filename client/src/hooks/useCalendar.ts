import { useEffect, useState } from 'react';
import adminServices from "@/services/admin";
import { DateSelectArg } from "@fullcalendar/core";
import {format, addDays, differenceInDays, addWeeks, isSameDay} from 'date-fns';
import authService from "@/services/auth";

export interface Court {
    _id: string;
    name: string;
}
export interface Player{
    _id:string;
    firstName: string;
    lastName: string;
    email: string;
}
export interface CalendarData {
    _id: string;
    start: string;
    end: string;
    land: Court[];
    playerSelection: Array<Player>;
    openToPublic?: boolean;
    playerInitiator?: Player;
    type: string;
    startTime: string;
    endTime: string;
    startHour?:number;
    endHour?:number;
    updatedAt?: string,
}

export interface SelectingCalendarData {
    start: string;
    end: string;
}

export interface UseCalendarOptions {
    courtId?: number;
    startDate?: string;
    endDate?: string;
}

export interface FilterOptions {
    playerSearchText: string;
    typeSearchText: string;
    selectedTypes: string[];
    selectedLands: Court[];
    showOpen: boolean;
}

export interface UseCalendarReturn {
    lands: Court[];
    slots: CalendarData[];
    filteredSlots: CalendarData[];
    selectedSlots: Array<CalendarData>;
    setReservationParameters: (params: ReservationParameters | undefined) => void;
    updateSelectedSlots: (selectInfo: DateSelectArg) => void;
    confirmReservation: () => void;
    deleteSlot: (slotId: string) => void;
    updateSlot: (slotId: string, updatedData: Partial<CalendarData>) => void;
    reservationParameters: ReservationParameters | undefined;
    slotDetails: CalendarData | undefined;
    setSlotDetails: (slot:CalendarData | undefined) => void;
    isLoading: boolean;
    error: Error | null;
    clearSelectedSlots: () => void;
    availableTypes: string[];
    filters: FilterOptions;
    setFilters: (filters: FilterOptions) => void;
    updateFilter: (key: keyof FilterOptions, value: any) => void;
    resetFilters: () => void;
}

export interface ReservationParameters {
    type: string;
    recursiveSchedule?: {
        end: Date,
        weekly: boolean;

    } ;
    exceptions: Date[];
    openToPublic: boolean;
    lands: Array<Court>;
}


export const useCalendar = (): UseCalendarReturn => {
    const { isLoading: isLoadingLands, error: landsError, data: lands } = adminServices.useGetLands();
    const { data: user } = authService.useFetchUser();
    const [filters, setFilters] = useState<FilterOptions>({
        playerSearchText: '',
        typeSearchText: '',
        selectedTypes: [],
        selectedLands: [],
        showOpen: true,
    });

    const { isLoading: isLoadingSlots, error: slotsError, data: slots, refetch } = adminServices.useGetCalendarSlots(filters.selectedLands);
    const { mutate: addCalendarSlots } = adminServices.useAddCalendarSlots();
    const {mutate: updateCalendarSlots} = adminServices.useUpdateCalendarSlot();
    const {mutate: deleteCalendarSlot} = adminServices.useDeleteSlot();
    const [reservationParameters, setReservationParameters] = useState<ReservationParameters | undefined>();
    const [selectedSlots, setSelectedSlots] = useState<Array<CalendarData>>([]);
    const [slotDetails, setSlotDetails] = useState<CalendarData | undefined>();
    const [availableTypes, setAvailableTypes] = useState<string[]>([]);
    const [filteredSlots, setFilteredSlots] = useState<CalendarData[]>([]);

    // Update a single filter property
    const updateFilter = (key: keyof FilterOptions, value: any) => {
        console.log(key, value);
        setFilters(prevFilters => ({
            ...prevFilters,
            [key]: value
        }));
    };

    // Reset all filters
    const resetFilters = () => {
        if (lands && availableTypes) {
            setFilters({
                playerSearchText: '',
                typeSearchText: '',
                selectedTypes: [...availableTypes],
                selectedLands: lands,
                showOpen: true,
            });
        }
    };

    // Fonction pour supprimer un créneau
    const deleteSlot = async (slotId: string) => {
        try {
            // Appel API pour supprimer le créneau
            // À remplir plus tard
            console.log(`Suppression du créneau avec ID: ${slotId}`);

            deleteCalendarSlot(slotId, {
                onSuccess: () => {
                    setSlotDetails(undefined);
                    refetch();
                    // Clear selected slots after successful reservation
                    setSelectedSlots([]);
                    setReservationParameters(undefined);
                },
                onError: (error: Error) => {
                    console.error("Failed to delete reservation:", error);
                }
            });
            // Après suppression, réinitialiser slotDetails et rafraîchir les données

        } catch (error) {
            console.error("Erreur lors de la suppression du créneau:", error);
        }
    };

    // Fonction pour mettre à jour un créneau
    const updateSlot = async (slotId: string, updatedData: Partial<CalendarData>) => {
        try {
            // Vérification que le créneau existe
            if (!slotId) {
                console.error("ID de créneau non valide");
                return;
            }

            updateCalendarSlots({id:slotId, slots:{...updatedData, land:undefined, lands: updatedData.land}}, {
                onSuccess: () => {
                    if (slotDetails && slotDetails._id === slotId) {

                        setSlotDetails({
                            ...slotDetails,
                            ...updatedData,

                        });
                    }

                    // Rafraîchir les données
                    refetch();
                    // Clear selected slots after successful reservation
                    setSelectedSlots([]);
                    setReservationParameters(undefined);
                },
                onError: (error: Error) => {
                    console.error("Failed to update reservation:", error);
                }
            });



        } catch (error) {
            console.error("Erreur lors de la mise à jour du créneau:", error);
        }
    };

    const confirmReservation = async () => {
        if (selectedSlots.length === 0 || !reservationParameters) {
            console.error("No slots selected or reservation parameters not set");
            return;
        }
        const formattedSlots = selectedSlots
            .filter(slot => slot.land.length > 0)  // S'assurer qu'il y a au moins un terrain
            .map(slot => ({
                day:  new Date(slot.start).toISOString().split('T')[0] ,
                startHour: new Date(slot.start).getHours() + new Date(slot.start).getMinutes() / 60,
                endHour: new Date(slot.end).getHours() + new Date(slot.end).getMinutes() /60,
                playerInitiator:  user._id ,
                playerSelection: slot.playerSelection.map(player => ( player._id )),
                openToPublic: slot.openToPublic ?? false,
                type: slot.type,
                lands:  slot.land ,  // Ici, on est sûr qu'il y a au moins un terrain
                createdAt:  new Date().toISOString() ,
                updatedAt:  new Date().toISOString() ,
                "__v": 1
            }));

        if (formattedSlots.length === 0) {
            console.error("Aucun créneau valide à envoyer.");
            return;
        }
        try {
            addCalendarSlots(formattedSlots, {
                onSuccess: () => {

                    console.log("Reservation confirmed");
                    // Clear selected slots after successful reservation
                    setSelectedSlots([]);
                    setReservationParameters(undefined);
                },
                onError: (error:Error) => {
                    console.error("Failed to confirm reservation:", error);
                }
            });
            refetch()
        } catch (error) {
            console.error("Unexpected error:", error);
        }
    };

    const clearSelectedSlots = () => {
        setSelectedSlots([]);
    };

    const updateSelectedSlots = (selectInfo: DateSelectArg) => {

        const startDate = new Date(selectInfo.startStr);
        const endDate = new Date(selectInfo.endStr);

        // Calculate days between start and end
        const daysDiff = differenceInDays(endDate, startDate);

        // Get time information (hours, minutes)
        const startHours = startDate.getHours();
        const startMinutes = startDate.getMinutes();
        const endHours = endDate.getHours();
        const endMinutes = endDate.getMinutes();

        // Create slots for each day in the selected range
        const newSlots: CalendarData[] = [];

        for (let i = 0; i <= daysDiff; i++) {
            const currentDate = addDays(startDate, i);

            // Format dates for the slot
            const slotStart = new Date(currentDate);
            slotStart.setHours(startHours, startMinutes);

            const slotEnd = new Date(currentDate);
            slotEnd.setHours(endHours, endMinutes);

            // Skip if slot end is before slot start (can happen with multi-day selections)
            if (slotEnd <= slotStart) continue;

            const _id = `selected-${format(slotStart, 'yyyy-MM-dd-HH-mm')}-${format(slotEnd, 'HH-mm')}`;

            newSlots.push({
                _id,
                start: slotStart.toISOString(),
                end: slotEnd.toISOString(),
                startTime: slotStart.toISOString(),
                endTime: slotEnd.toISOString(),
                land: [],
                playerSelection: [],
                openToPublic: reservationParameters?.openToPublic ?? false,
                type: reservationParameters?.type || 'Sélectionné',
            });
        }
        setSelectedSlots(prev => {
            // Filter out any previous selections that overlap with new selections
            const nonOverlappingPrevSlots = prev.filter(prevSlot => {
                const prevStart = new Date(prevSlot.startTime);
                const prevEnd = new Date(prevSlot.endTime);

                return !newSlots.some(newSlot => {
                    const newStart = new Date(newSlot.startTime);
                    const newEnd = new Date(newSlot.endTime);

                    // Check if there's an overlap
                    return (
                        (newStart >= prevStart && newStart < prevEnd) ||
                        (newEnd > prevStart && newEnd <= prevEnd) ||
                        (newStart <= prevStart && newEnd >= prevEnd)
                    );
                });
            });

            return [...nonOverlappingPrevSlots, ...newSlots];
        });
    };
    const applyRecursiveSlots = () => {
        if (!reservationParameters || !reservationParameters.recursiveSchedule || selectedSlots.length === 0) return;

        const { end, weekly } = reservationParameters.recursiveSchedule;
        const {exceptions } = reservationParameters;
        let newSlots: CalendarData[] = [...selectedSlots];
        const minDate = new Date(Math.min(...newSlots.map(slot => new Date(slot.start).getTime())));
        const maxDate = new Date(Math.max(...newSlots.map(slot => new Date(slot.end).getTime())));

        const period = differenceInDays( maxDate, minDate)+1;
        console.log("end:", end, "exceptions :", exceptions);
        selectedSlots.forEach(slot => {
            let nextStartDate = new Date(slot.start);
            let nextEndDate = new Date(slot.end);
            while (nextEndDate < end) {
                // Vérifier si la date est une exception
                if (exceptions.some((exc:Date) => isSameDay(exc, nextStartDate) || isSameDay(exc, nextEndDate))) {
                    break;
                }
                nextStartDate = weekly ? addWeeks(nextStartDate, 1) : addDays(nextStartDate, period);
                nextEndDate = weekly ? addWeeks(nextEndDate, 1) : addDays(nextEndDate, period);
                if (nextEndDate >= end) break;

                // Vérifier si la date est une exception
                if (exceptions.some((exc:Date) => isSameDay(exc, nextStartDate) || isSameDay(exc, nextEndDate))) {
                    break;
                }

                const newSlot: CalendarData = {
                    ...slot,
                    _id: `rec-${format(nextStartDate, 'yyyy-MM-dd-HH-mm')}`,
                    start: nextStartDate.toISOString(),
                    startTime: nextStartDate.toISOString(),
                    end: nextEndDate.toISOString(),
                    endTime:nextEndDate.toISOString(),
                    openToPublic: reservationParameters.openToPublic ?? false,
                };
                newSlots.push(newSlot);
            }
        });
        setSelectedSlots(newSlots);
    };
    const applyParameters = () => {
        if (!reservationParameters || selectedSlots.length === 0) return;
        applyRecursiveSlots()
        setSelectedSlots(prev => {
            return prev.map(slot => {
                return {
                    ...slot,
                    type: reservationParameters.type,
                    land: reservationParameters.lands,
                    openToPublic: reservationParameters.openToPublic ?? false,
                };
            });
        });
    };
    const applyFilters = () => {
        if (!slots) {
            return;
        }

        let result = [...slots];

        // Filter by selected courts/lands
        if (filters.selectedLands.length > 0) {
            result = result.filter((slot: CalendarData) =>
                slot.land.some(slotLand =>
                    filters.selectedLands.some(land => land._id === slotLand._id)
                )
            );
        }

        // Filter by selected types
        if (filters.selectedTypes.length > 0) {
            result = result.filter((slot: CalendarData) =>
                filters.selectedTypes.includes(slot.type)
            );
        }

        // Filter by type search text
        if (filters.typeSearchText) {
            const lowerCaseTypeFilter = filters.typeSearchText.toLowerCase();
            result = result.filter(slot =>
                slot.type.toLowerCase().includes(lowerCaseTypeFilter)
            );
        }

        // Filter by player search text
        if (filters.playerSearchText) {
            const lowerCaseFilter = filters.playerSearchText.toLowerCase();
            result = result.filter(slot => {
                // Check player initiator
                const initiatorMatches = slot.playerInitiator &&
                    (slot.playerInitiator.firstName.toLowerCase().includes(lowerCaseFilter) ||
                        slot.playerInitiator.lastName.toLowerCase().includes(lowerCaseFilter));

                // Check players in selection
                const selectionMatches = slot.playerSelection && slot.playerSelection.some((player: Player) =>
                    player.firstName.toLowerCase().includes(lowerCaseFilter) ||
                    player.lastName.toLowerCase().includes(lowerCaseFilter)
                );
                return initiatorMatches || selectionMatches;
            });
        }

        // Filter by visibility
        result = result.filter(slot =>
            (slot.openToPublic && filters.showOpen) || !slot.openToPublic
        );
        setFilteredSlots(result);
    }
    // Initialize selected lands when lands data is loaded
    useEffect(() => {
        if (lands) {
            setFilters(prev => ({
                ...prev,
                selectedLands: lands
            }));
        }
    }, [lands]);

    // Refetch slots when selected lands change
    useEffect(() => {
        if (filters.selectedLands.length > 0) {
            refetch();
        }
    }, [filters.selectedLands, refetch]);

    // Apply reservation parameters when they change
    useEffect(() => {
        applyParameters();
    }, [reservationParameters]);

    // Extract unique types from slots and set them as selected by default
    useEffect(() => {
        if (slots && slots.length > 0) {
            const uniqueTypes = Array.from(
                new Set(slots.map((slot: CalendarData) => slot.type))
            ).filter(Boolean) as string[];

            setAvailableTypes(uniqueTypes);

            // Initialize selectedTypes with all available types if none are selected
            if (filters.selectedTypes.length === 0) {
                setFilters(prev => ({
                    ...prev,
                    selectedTypes: uniqueTypes
                }));
            }
        }
    }, [slots]);

    // Apply filters to slots
    useEffect(() => {
        applyFilters()
    }, [slots, filters]);

    const isLoading = isLoadingLands || isLoadingSlots;
    const error = landsError || slotsError;
    console.log("slots", slots);
    return {
        lands: lands || [],
        slots: slots || [],
        filteredSlots,
        selectedSlots,
        setReservationParameters,
        updateSelectedSlots,
        confirmReservation,
        deleteSlot,
        updateSlot,
        reservationParameters,
        slotDetails,
        setSlotDetails,
        isLoading,
        error,
        clearSelectedSlots,
        availableTypes,
        filters,
        setFilters,
        updateFilter,
        resetFilters
    };
};