import { useState, useEffect } from "react";
import { useCalendarContext } from "@/components/Admin/Calendar/CalendarProvider.tsx";
import { CalendarData, Court } from "@/hooks/useCalendar";
import { format, parse } from "date-fns";

export const SlotDetails = () => {
    const { slotDetails, deleteSlot, updateSlot, lands, availableTypes } = useCalendarContext();
    const [isEditing, setIsEditing] = useState(false);
    const [editedSlot, setEditedSlot] = useState<Partial<CalendarData>>({});
    const [selectedDate, setSelectedDate] = useState<string>("");
    const [startTime, setStartTime] = useState<string>("");
    const [endTime, setEndTime] = useState<string>("");

    // Initialiser les valeurs d'édition lorsque slotDetails change
    useEffect(() => {
        if (slotDetails) {
            const startDate = new Date(slotDetails.start);
            const endDate = new Date(slotDetails.end);

            setSelectedDate(format(startDate, "yyyy-MM-dd"));
            setStartTime(format(startDate, "HH:mm"));
            setEndTime(format(endDate, "HH:mm"));

            setEditedSlot({
                type: slotDetails.type,
                openToPublic: slotDetails.openToPublic,
                land: slotDetails.land
            });
        }
    }, [slotDetails]);

    if (!slotDetails) return <p>Aucun créneau sélectionné.</p>;

    const handleDelete = () => {
        if (slotDetails && slotDetails._id) {
            if (window.confirm('Êtes-vous sûr de vouloir supprimer ce créneau ?')) {
                deleteSlot(slotDetails._id);
            }
        }
    };

    const toggleEdit = () => {
        setIsEditing(!isEditing);
    };

    const handleInputChange = (field: string, value: any) => {
        setEditedSlot({
            ...editedSlot,
            [field]: value
        });
    };

    const handleSave = () => {
        if (!slotDetails || !slotDetails._id) return;

        // Parse local times
        const startDateTime = parse(`${selectedDate}T${startTime}:00`, "yyyy-MM-dd'T'HH:mm:ss", new Date());
        const endDateTime = parse(`${selectedDate}T${endTime}:00`, "yyyy-MM-dd'T'HH:mm:ss", new Date());

        // Get timezone offset in minutes
        const tzOffset = startDateTime.getTimezoneOffset();

        // Create adjusted dates (add offset to compensate for toISOString conversion)
        const startDateTimeAdjusted = new Date(startDateTime.getTime() - tzOffset * 60000);
        const endDateTimeAdjusted = new Date(endDateTime.getTime() - tzOffset * 60000);

        // Calculate hours as before
        const startHour = startDateTime.getHours() + startDateTime.getMinutes() / 60;
        const endHour = endDateTime.getHours() + endDateTime.getMinutes() / 60;

        // Create update object with adjusted dates
        const updatedData: Partial<CalendarData> = {
            ...editedSlot,
            start: startDateTimeAdjusted.toISOString(),
            end: endDateTimeAdjusted.toISOString(),
            startTime: startDateTimeAdjusted.toISOString(),
            endTime: endDateTimeAdjusted.toISOString(),
            updatedAt: new Date().toISOString(),
            startHour,
            endHour
        };

        console.log("updatedData", updatedData);
        updateSlot(slotDetails._id, updatedData);
        setIsEditing(false);
    };


    const handleCourtChange = (courtId: string, checked: boolean) => {
        const currentLands = editedSlot.land || [];
        let newLands: Court[] = [];

        if (checked) {
            // Ajouter le terrain s'il n'est pas déjà présent
            const courtToAdd = lands.find(land => land._id === courtId);
            if (courtToAdd && !currentLands.some(land => land._id === courtId)) {
                newLands = [...currentLands, courtToAdd];
            } else {
                newLands = [...currentLands];
            }
        } else {
            // Retirer le terrain
            newLands = currentLands.filter(land => land._id !== courtId);
        }

        setEditedSlot({
            ...editedSlot,
            land: newLands
        });
    };

    if (isEditing) {
        // Mode édition
        return (
            <div className="p-4 bg-white rounded-lg shadow-md">
                <h2 className="text-lg font-semibold mb-4">Modifier le créneau</h2>

                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Type</label>
                    <select
                        className="w-full p-2 border rounded"
                        value={editedSlot.type || ''}
                        onChange={(e) => handleInputChange('type', e.target.value)}
                    >
                        {availableTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Date</label>
                    <input
                        type="date"
                        className="w-full p-2 border rounded"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Heure de début</label>
                        <input
                            type="time"
                            className="w-full p-2 border rounded"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Heure de fin</label>
                        <input
                            type="time"
                            className="w-full p-2 border rounded"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                        />
                    </div>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Terrains</label>
                    <div className="max-h-40 overflow-y-auto p-2 border rounded">
                        {lands.map(court => (
                            <div key={court._id} className="flex items-center mb-1">
                                <input
                                    type="checkbox"
                                    id={`court-${court._id}`}
                                    checked={editedSlot.land?.some(land => land._id === court._id) || false}
                                    onChange={(e) => handleCourtChange(court._id, e.target.checked)}
                                    className="mr-2"
                                />
                                <label htmlFor={`court-${court._id}`}>{court.name}</label>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mb-4">
                    <label className="flex items-center">
                        <input
                            type="checkbox"
                            checked={editedSlot.openToPublic || false}
                            onChange={(e) => handleInputChange('openToPublic', e.target.checked)}
                            className="mr-2"
                        />
                        <span>Ouvert au public</span>
                    </label>
                </div>

                <div className="flex justify-end gap-2 mt-4">
                    <button
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition-colors"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    >
                        Enregistrer
                    </button>
                </div>
            </div>
        );
    }

    // Mode affichage
    return (
        <div className="p-4 bg-white rounded-lg shadow-md">
            <h2 className="text-lg font-semibold mb-2">{slotDetails.type}</h2>
            <p><strong>Créateur de l'évènement :</strong> {slotDetails.playerInitiator?.lastName} {slotDetails.playerInitiator?.firstName}</p>

            <p><strong>Début :</strong> {new Date(slotDetails.start).toLocaleString()}</p>
            <p><strong>Fin :</strong> {new Date(slotDetails.end).toLocaleString()}</p>
            {slotDetails.land &&
                (
                    slotDetails.land.length > 0 ? (
                        <p><strong>Terrain :</strong> {slotDetails.land.map(court => court.name).join(", ")}</p>
                    ) : (
                        <p>Aucun terrain associé.</p>
                    )
                )
            }
            {slotDetails.playerSelection?.length > 0 && (
                <p><strong>Joueurs :</strong> {slotDetails.playerSelection.map(player => player.firstName).join(", ")}
                </p>
            )}
            {slotDetails.openToPublic !== undefined &&
                <p><strong>Ouvert au public :</strong> {slotDetails.openToPublic.toString()}</p>}

            <div className="mt-4 flex justify-end gap-2">
                <button
                    onClick={toggleEdit}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                    Modifier
                </button>
                <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                    Supprimer
                </button>
            </div>
        </div>
    );
};