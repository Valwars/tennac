import { Request, Response } from "express";
import {
    createSlot,
    deleteSlot,
    generateTimeSlots,
    getSlotById,
    getSlots,
    patchSlot
} from "../utils/slots.js";
import {Slot, ISlot} from "../models/Slot.js";
import { Land, ILand } from "../models/Land.js";
import mongoose from "mongoose";
import {
    sendCancelSlot,
    sendCreateSlotConfirmation, sendJoinRequest,
    sendSlotHasNoMoreUsers, sendUserAddedToSlot,
    sendUserLeavedSlot, sendUserRemovedFromSlot
} from "../utils/mailSender.js";
import Sports from "../models/Sports.js";
import { getWeatherCondition} from "../utils/weather.js";

/**
 * Crée un nouveau créneau (Slot).
 * @route POST /api/slots
 */
export const createNewSlot = async (req: Request, res: Response): Promise<void> => {
    try {
        const slotData = req.body;
        slotData.playerInitiator = req.body.userId; // Récupère le userId du token

        const newSlot = await createSlot(slotData);
        await sendCreateSlotConfirmation(newSlot);
        res.status(201).json({ message: "", slot: newSlot });
    } catch (error) {
        res.status(500).json({ message: "", error: (error as Error).message });
    }
};

/**
 * Récupère les créneaux d'une date donnée et d'un type de terrain spécifique,
 * en respectant la plage horaire et la durée définie pour chaque terrain.
 * @route GET /api/slots/date/:date/type/:landType
 */
export const getSlotsByDateAndLandType = async (req: Request, res: Response): Promise<void> => {
    try {
        const date = new Date(req.params.date);
        const sport = req.params.type; // Type de terrain à filtrer
        // Récupérer les terrains correspondant au type donné
        const lands: ILand[] = await Land.find({ sport: sport });

        if (lands.length === 0) {
            res.status(404).json({ message: "No lands found for the given type" });
            return;
        }

        // Créer deux objets Date distincts pour dayStart et dayEnd
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        // Trouver les créneaux existants pour la date donnée et les terrains trouvés
        const slots: ISlot[] = await Slot.find({
            day: { $gte: dayStart, $lt: dayEnd },
            land: { $in: lands.map(land => land._id) },
        })
            .populate("playerInitiator", "-password")
            .populate("playerSelection", "-password")
            .populate("land")
            .lean()
        ;


        const weatherData = await getWeatherCondition(date.toISOString().split("T")[0]); // Format YYYY-MM-DD


        // Regrouper les créneaux par terrain et compléter avec des créneaux vides
        // Traiter les créneaux par terrain et ajouter la météo
        const groupedSlots = await Promise.all(
            lands.map(async (land) => {
                const landSlots: ISlot[] = slots
                    .filter((slot) => slot.land && slot.land._id.toString() === (land._id as mongoose.Types.ObjectId).toString())
                    .sort((a, b) => a.startHour - b.startHour); // Tri par heure de début

                const filledSlots = generateTimeSlots(land, landSlots, date);

                // Associer la météo à chaque créneau
                const enrichedSlots = filledSlots.map((slot) => {
                    const slotStartHour = slot.startHour; // Heure de début du créneau
                    const slotEndHour = slotStartHour + land.slotDuration; // Heure de fin
                    const matchingWeather = weatherData.find(
                        (w : any) => {
                            const weatherHour = new Date(w.time).getHours();
                            return weatherHour >= slotStartHour && weatherHour < slotEndHour;
                        }
                    );

                    return {
                        ...slot,
                        weatherCondition: matchingWeather?.weatherCondition || null, // Associer la météo ou null si pas de correspondance
                    };
                });

                return { land, slots: enrichedSlots };
            })
        );


        res.json(groupedSlots);
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Error retrieving slots by date and land type", error: (error as Error).message });

    }
};

/**
 * Récupère les créneaux auxquels l'utilisateur participe.
 * @route GET /api/slots/user
 */
export const getSlotsByUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.body.userId; // Récupère le userId depuis le token

        const slots: ISlot[] = await getSlots({
            $or: [{ playerInitiator: userId }, { playerSelection: userId }],
        });

        res.json(slots);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving slots by user", error: (error as Error).message });
    }
};

/**
 * Récupère un créneau par son ID.
 * @route GET /api/slots/:id
 */
export const getSlot = async (req: Request, res: Response): Promise<void> => {
    try {
        const slotId = req.params.id;
        const slot: ISlot | null = await getSlotById(slotId);

        if (!slot) {
            res.status(404).json({ message: "Slot not found" });
            return;
        }

        res.json(slot);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving slot", error: (error as Error).message });
    }
};


/**
 * Récupère les créneaux d'une journée pour un terrain spécifique.
 * Si des créneaux existent en DB, ils sont utilisés pour remplir le planning,
 * sinon des créneaux par défaut sont générés.
 * @route GET /api/slots/day/:date/land/:landId
 */
export const getSlotsForADay = async (req: Request, res: Response): Promise<void> => {
    try {
        const date = new Date(req.params.date);
        const landId = req.params.landId;

        // Récupérer le terrain
        const land: ILand | null = await Land.findById(landId).lean();
        if (!land) {
            res.status(404).json({ message: "No lands found for the given type" });
            return;
        }

        const sport = await Sports.findById(land.sport);
        land.sport = sport?.name || land.sport;

        // Créer les objets Date distincts pour la recherche des slots
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        // Trouver les créneaux existants pour la date donnée et le terrain
        const slots: ISlot[] = await Slot.find({
            day: { $gte: dayStart, $lt: dayEnd },
            land: land._id,
        })
            .populate("playerInitiator", "-password")
            .populate("playerSelection", "-password")
            .populate("land")
            .lean();

        // Trier les créneaux par heure de début
        const landSlots: ISlot[] = slots
            .filter((slot) => slot.land && slot.land._id.toString() === (land._id as mongoose.Types.ObjectId).toString())
            .sort((a, b) => a.startHour - b.startHour);

        // ✅ Récupérer la météo pour la journée complète
        const weatherData = await getWeatherCondition(date.toISOString().split("T")[0]);

        // Générer les créneaux hypothétiques en fonction de la plage horaire et de la durée
        const filledSlots = generateTimeSlots(land, landSlots, date).map((slot) => {
            const slotStartHour = slot.startHour;
            const slotEndHour = slotStartHour + land.slotDuration;

            // Trouver la météo correspondante à l'heure du slot
            const matchingWeather = weatherData.find(
                (w) => {
                    const weatherHour = new Date(w.time).getHours();
                    return weatherHour >= slotStartHour && weatherHour < slotEndHour;
                }
            );

            return {
                ...slot,
                weatherCondition: matchingWeather?.weatherCondition || null
            };
        });

        res.json({ land, filledSlots });
    } catch (error) {
        console.error("❌ Erreur lors de la récupération des créneaux :", error);
        res.status(500).json({ message: "Error retrieving slots by date and land type", error: (error as Error).message });
    }
};
/**
 * Met à jour un créneau.
 * @route PATCH /api/slots/:id
 */
export const updateSlot = async (req: Request, res: Response): Promise<void> => {
    try {
        const slotId = req.params.id;
        const updateData = req.body;

        // Récupère le créneau existant
        const slot: ISlot | null = await getSlotById(slotId);
        if (!slot) {
            res.status(404).json({ message: "Slot not found" });
            return;
        }

        // Vérifie que l'utilisateur est le créateur du slot
        if (slot.playerInitiator.toString() !== req.body.userId) {
            res.status(403).json({ message: "Only the slot creator can update this slot" });
            return;
        }

        // Si la sélection des joueurs est mise à jour, on compare l'ancienne sélection avec la nouvelle
        let removedUsers: string[] = [];
        let addedUsers: string[] = [];
        if (updateData.playerSelection) {
            // Convertit l'ancienne sélection en tableau de chaînes
            const oldSelection = slot.playerSelection.map((id: any) => id.toString());
            // La nouvelle sélection doit être un tableau (par exemple, de chaînes)
            const newSelection = updateData.playerSelection.map((id: any) => id.toString());

            removedUsers = oldSelection.filter((id: string) => !newSelection.includes(id));
            addedUsers = newSelection.filter((id: string) => !oldSelection.includes(id));
        }

        // Met à jour le créneau
        const updatedSlot: ISlot | null = await patchSlot(slotId, updateData);

        // Envoie des emails pour les utilisateurs retirés et ajoutés
        if (removedUsers.length > 0) {
            removedUsers.forEach(async (userId: string) => {
                await sendUserRemovedFromSlot(userId);
            });
        }
        if (addedUsers.length > 0) {
            addedUsers.forEach(async (userId: string) => {
                await sendUserAddedToSlot(userId);
            });
        }

        res.json({ message: "Slot updated successfully", slot: updatedSlot });
    } catch (error) {
        res.status(500).json({ message: "Error updating slot", error: (error as Error).message });
    }
};

/**
 * Un utilisateur quitte un créneau.
 * @route PATCH /api/slots/:id/leave
 */
export const leaveSlot = async (req: Request, res: Response): Promise<void> => {
    try {
        const slotId = req.params.id;
        const userId = req.body.userId; // Récupère l'userId depuis le token

        const updatedSlot = await Slot.findByIdAndUpdate(
            slotId,
            { $pull: { playerSelection: userId } },
            { new: true, runValidators: true }
        );

        if (!updatedSlot) {
            res.status(404).json({ message: "Slot not found" });
            return;
        }

        // Si le slot ne contient plus personne dans la sélection, on le supprime.
        if (!updatedSlot.playerSelection || updatedSlot.playerSelection.length === 0) {
            await updatedSlot.deleteOne();
            await sendSlotHasNoMoreUsers(updatedSlot.playerInitiator.toString());
            res.json({ message: "User removed from slot and slot deleted" });
            return;
        }

        await sendUserLeavedSlot(updatedSlot.playerInitiator.toString(), updatedSlot.playerSelection.toString());
        res.json({ message: "User removed from slot", slot: updatedSlot });
    } catch (error) {
        res.status(500).json({ message: "Error leaving slot", error: (error as Error).message });
    }
};

/**
 * Annule un créneau (seul le créateur peut l'annuler).
 * @route DELETE /api/slots/:id
 */
export const cancelSlot = async (req: Request, res: Response): Promise<void> => {
    try {
        const slotId = req.params.id;
        const userId = req.body.userId; // Récupère le userId depuis le token

        const slot: ISlot | null = await getSlotById(slotId);
        if (!slot) {
            res.status(404).json({ message: "Slot not found" });
            return;
        }

        if (slot.playerInitiator._id.toString() !== userId) {
            res.status(403).json({ message: "Only the slot creator can cancel this slot" });
            return;
        }
        await sendCancelSlot(slot);
        await deleteSlot(slotId);
        res.json({ message: "Slot canceled successfully" });
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Error canceling slot", error: (error as Error).message });
    }
};


/**
 * Demande à rejoindre un créneau.
 * Récupère l'utilisateur (via userId dans le body) et le créneau (via l'id dans les paramètres),
 * puis récupère le créateur du créneau et lui envoie un email pour l'informer qu'un utilisateur est intéressé pour rejoindre.
 *
 * @route POST /api/slots/:id/join
 */
export const askToJoinSlot = async (req: Request, res: Response): Promise<void> => {
    try {
        // Récupération de l'id du créneau depuis les paramètres et de l'id de l'utilisateur depuis le body.
        const slotId = req.params.id;
        const { userId } = req.body;

       await sendJoinRequest(userId,slotId);
        res.json({ message: "Demande envoyée avec succès" });
    } catch (error) {
        console.error("Erreur dans askToJoinSlot :", (error as Error).message);
        res.status(500).json({ message: "Erreur lors de la demande pour rejoindre le créneau", error: (error as Error).message });
    }
};