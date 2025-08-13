import mongoose, {FilterQuery} from "mongoose";
import { Slot, ISlot } from "../models/Slot.js";
import {ILand} from "../models/Land.js";
import User from "../models/User.js";

/**
 * Crée un nouveau créneau (Slot).
 * @param slotData Données du créneau à créer.
 * @returns Le créneau créé.
 */
export const createSlot = async (slotData: Partial<ISlot>): Promise<ISlot> => {
    try {

        const slotTest = await Slot.findOne({
            day: slotData.day,
            startHour: slotData.startHour,
            land: slotData.land
        })

        if(slotTest) throw new Error("Slot already exists");

        // Récupération des joueurs impliqués
        const playerIds = [
            slotData.playerInitiator,
            ...(slotData.playerSelection || [])
        ];

        // Vérification si un joueur est blacklisté
        const blacklistedPlayers = await User.find({
            _id: { $in: playerIds },
            blacklisted: true
        });

        if (blacklistedPlayers.length > 0) {
            throw new Error(`${blacklistedPlayers.length > 1 ? "Plusieurs joueurs sont" : "Un joueur est"} blacklisté.`);
        }

        // Vérification que chaque utilisateur a vérifié son compte
        const notVerifiedPlayers = await User.find({
            _id: { $in: playerIds },
            isAccountVerified: false
        });

        if (notVerifiedPlayers.length > 0) {
            throw new Error(
                `${notVerifiedPlayers.length > 1 ? "Plusieurs joueurs n'ont pas" : "Un joueur n'a pas"} vérifié son compte.`
            );
        }

        const slot = new Slot(slotData);
        await slot.save();
        return slot;
    } catch (error) {
        throw new Error(`${(error as Error).message}`);
    }
};

/**
 * Récupère un créneau par son ID.
 * @param slotId ID du créneau.
 * @returns Le créneau trouvé ou `null` si non trouvé.
 */
export const getSlotById = async (slotId: string): Promise<ISlot | null> => {
    try {
        return await Slot.findById(slotId).populate("playerInitiator").populate("playerSelection").populate("land");
    } catch (error) {
        throw new Error(`Error retrieving slot: ${(error as Error).message}`);
    }
};

/**
 * Récupère tous les créneaux avec des options de filtrage.
 * @param filter Filtre MongoDB optionnel (ex: { openToPublic: true }).
 * @returns Liste des créneaux trouvés.
 */
export const getSlots = async (filter: FilterQuery<ISlot> = {}): Promise<ISlot[]> => {
    try {
        return await Slot.find(filter)
            .populate("playerInitiator", "-password")
            .populate("playerSelection", "-password")
            .populate("land");
    } catch (error) {
        throw new Error(`Error retrieving slots: ${(error as Error).message}`);
    }
};


/**
 * Crée plusieurs créneaux (Slots).
 * @param slotsData Tableau des créneaux à créer.
 * @returns Un tableau des créneaux créés.
 */
export const createSlots = async (slotsData: Partial<ISlot>[]): Promise<ISlot[]> => {
    try {
        const createdSlots: ISlot[] = [];

        for (const slotData of slotsData) {
            const slotExists = await Slot.findOne({
                day: slotData.day,
                startHour: slotData.startHour,
                endHour: slotData.endHour,
                lands: slotData.land
            });

            if (!slotExists) {
                const slot = new Slot(slotData);
                await slot.save();
                createdSlots.push(slot);
            }
        }

        return createdSlots;
    } catch (error) {
        throw new Error(`Error creating slots: ${(error as Error).message}`);
    }
};

/**
 * Met à jour un créneau partiellement.
 * @param slotId ID du créneau à mettre à jour.
 * @param updateData Données à modifier.
 * @returns Le créneau mis à jour.
 */
export const patchSlot = async (slotId: string, updateData: Partial<ISlot>): Promise<ISlot | null> => {
    try {
        const id = String(slotId);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid slot ID format");
        }
        const safeUpdateData = { ...updateData, land:updateData.land ?? null };

        // If _id is in updateData, remove it as it shouldn't be modified
        if ('_id' in safeUpdateData) {
            delete safeUpdateData._id;
        }
        console.log("find and update", slotId, updateData);
        const updatedSlot = await Slot.findByIdAndUpdate(id, safeUpdateData, { new: true, runValidators: true });
        console.log("updating slots", updatedSlot);
        if (!updatedSlot) throw new Error("Slot not found");
        return updatedSlot;
    } catch (error) {
        throw new Error(`Error updating slot: ${(error as Error).message}`);
    }
};
/**
 * Supprime un créneau.
 * @param slotId ID du créneau à supprimer.
 */
export const deleteSlot = async (slotId: string): Promise<void> => {
    try {
        const slot = await Slot.findById(slotId);
        if (!slot) throw new Error("Slot not found");

        await slot.deleteOne();
        console.log("Slot deleted successfully");
    } catch (error) {
        throw new Error(`Error deleting slot: ${(error as Error).message}`);
    }
};

/**
 * Génère tous les créneaux possibles pour un terrain donné, en fonction de sa plage horaire et de la durée des créneaux.
 * Remplit les créneaux existants et ajoute des créneaux vides si nécessaire.
 * @param land Terrain pour lequel générer les créneaux (doit contenir hoursStart, hoursEnd et slotDuration en heures).
 * @param existingSlots Liste des créneaux existants pour ce terrain et cette date.
 * @param date La date concernée.
 * @returns Un tableau de créneaux.
 */
export const generateTimeSlots = (land: any, existingSlots: any[], date: Date) => {
    const slots = [];
    let currentHour = land.hoursStart; // par exemple, 8 pour 8h00

    while (currentHour + land.slotDuration <= land.hoursEnd) {
        // Vérifier si un créneau existe déjà pour cet horaire
        const existingSlot = existingSlots.find(slot => slot.startHour === currentHour);

        if (existingSlot) {
            slots.push(existingSlot); // Ajouter le créneau existant
        } else {
            // Créer un créneau vide pour cet horaire
            slots.push({
                day: date,
                startHour: currentHour,
                playerInitiator: null,
                playerSelection: [],
                openToPublic: true,
                type: land.type,
                land: land._id,
                isEmpty: true,
            });
        }

        // Passer au créneau suivant en incrémentant de la durée définie (en heures)
        currentHour += land.slotDuration;
    }

    return slots;
};


export const getAllSlots = async (filteredLands: Partial<ILand>[]) => {
    try {
        // Get all slots from the database for the specified land IDs
        const landIdsArray = filteredLands.map(land => land._id);

// Fetch existing slots from database
        const existingSlots = await Slot.find({
            $or: [
                { lands: { $in: landIdsArray } }, // Vérifie si landIdsArray est dans le tableau lands
                { land: { $in: landIdsArray } }   // Vérifie si landIdsArray est dans le champ land
            ]
        })
            .populate('playerInitiator', 'firstName lastName email')
            .populate('playerSelection', 'firstName lastName email')
            .populate('land', 'name location hoursStart hoursEnd slotDuration')
            .populate('lands', 'name location hoursStart hoursEnd slotDuration')
            .lean();
// Fetch complete land details for the specified land IDs
        const formattedSlots = existingSlots.map(slot => {
            const startTime = slot.day;
            const startHourInMinutes = slot.startHour * 60;

            // Conversion startHour en heures, minutes et secondes
            const hours = Math.floor(startHourInMinutes / 60);
            const minutes = Math.floor(startHourInMinutes % 60);
            const seconds = Math.round((startHourInMinutes % 1) * 60);

            startTime.setHours(hours, minutes, seconds, 0);

            // Calcul de l'heure de fin

            const endTime = new Date(startTime);
            const lands = slot.land  ? [slot.land] : slot.lands
            let slotDurationInMinutes
            if( slot.land){
                // @ts-ignore
                slotDurationInMinutes = slot.land.slotDuration*60;
            }
            else if (slot.endHour){
                slotDurationInMinutes = Math.abs(slot.endHour - slot.startHour)*60
            }
            else{
                slotDurationInMinutes = 0
            }

            const durationHours = Math.floor(slotDurationInMinutes / 60);
            const durationMinutes = Math.floor(slotDurationInMinutes % 60);
            const durationSeconds = Math.round((slotDurationInMinutes % 1) * 60);

            endTime.setHours(endTime.getHours() + durationHours);
            endTime.setMinutes(endTime.getMinutes() + durationMinutes);
            endTime.setSeconds(endTime.getSeconds() + durationSeconds);

            // Retourne le slot avec les dates formatées
            return {
                ...slot,
                land: lands,  // Place land after ...slot to ensure it overrides the original land property
                startTime,
                endTime
            };
        });
        console.log("formattedSlots", formattedSlots);
        return formattedSlots;
    } catch (error) {
        console.error("Error fetching slots:", error);
        throw new Error("Error fetching slots");
    }
};