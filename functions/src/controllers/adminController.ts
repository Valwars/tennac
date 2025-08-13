import { Request, Response } from "express";
import { Land, ILand } from "../models/Land.js";
import { UserReport, IUserReport } from "../models/UserReport.js";
import { LandReport, ILandReport } from "../models/LandReport.js";
import User, { IUser } from "../models/User.js";
import Sports from "../models/Sports.js";
import {createSlots, deleteSlot, getAllSlots, getSlotById, patchSlot} from "../utils/slots.js";
import {ISlot, Slot} from "../models/Slot.js";
import mongoose from "mongoose";
import {sendCancelSlot} from "../utils/mailSender.js";



/**
 * Récupère tous les reports sur les utilisateurs.
 * @route GET /api/admin/reports/users
 */
export const getUserReports = async (req: Request, res: Response): Promise<void> => {
    try {


        const reports: IUserReport[] = await UserReport.find()
            .populate("fromUser", "-password")
            .populate("toUser", "-password");

        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving user reports", error: (error as Error).message });
    }
};

/**
 * Récupère tous les reports sur les terrains.
 * @route GET /api/admin/reports/lands
 */
export const getLandReports = async (req: Request, res: Response): Promise<void> => {
    try {


        const reports: ILandReport[] = await LandReport.find()
            .populate("fromUser", "-password")
            .populate("toLand");

        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving land reports", error: (error as Error).message });
    }
};

/**
 * Récupère les reports créés par l'utilisateur (User & Land Reports).
 * @route GET /api/reports
 */
export const getAllReports = async (req: Request, res: Response): Promise<void> => {
    try {

        const userReports: IUserReport[] = await UserReport.find().populate("toUser", "-password");
        const landReports: ILandReport[] = await LandReport.find().populate("toLand");

        res.json({ userReports, landReports });
    } catch (error) {
        res.status(500).json({ message: "Error retrieving reports", error: (error as Error).message });
    }
};
/**
 * Récupère tous les utilisateurs.
 * @route GET /api/admin/users
 */
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
    try {


        const users: IUser[] = await User.find().select("-password");
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving users", error: (error as Error).message });
    }
};

/**
 * Récupère tous les terrains.
 * @route GET /api/admin/lands
 */
export const getAllLands = async (req: Request, res: Response): Promise<void> => {
    try {

        const lands: ILand[] = await Land.find().sort({ createdAt: -1 });
        res.json(lands);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving lands", error: (error as Error).message });
    }
};

/**
 * Met à jour un terrain, ou le crée si l'id est "undefined".
 * @route PATCH /api/admin/lands/:id
 */
export const updateLand = async (req: Request, res: Response): Promise<void> => {
    try {


        const landId: string = req.params.id;
        // Exclure userId de updateData si présent
        const { userId, ...updateData } = req.body;

        if (Object.keys(updateData).length === 0) {
            res.status(400).json({ message: "No update data provided" });
            return;
        }

        // Si l'id est "undefined" ou non défini, créer un nouveau terrain.
        if (!landId || landId === "new") {
            const newLand: ILand = new Land(updateData);
            await newLand.save();
            res.status(201).json({ message: "Land created successfully", land: newLand });
            return;
        }

        const updatedLand: ILand | null = await Land.findByIdAndUpdate(
            landId,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedLand) {
            res.status(404).json({ message: "Land not found" });
            return;
        }

        res.json({ message: "Land updated successfully", land: updatedLand });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Error updating land", error: (error as Error).message });
    }
};

/**
 * Supprime un report (utilisateur ou terrain).
 * @route DELETE /api/admin/reports/:id
 */
export const deleteReport = async (req: Request, res: Response): Promise<void> => {
    try {


        const reportId: string = req.params.id;

        let report: IUserReport | ILandReport | null = await UserReport.findById(reportId);
        if (!report) {
            report = await LandReport.findById(reportId);
        }

        if (!report) {
            res.status(404).json({ message: "Report not found" });
            return;
        }

        await report.deleteOne();
        res.json({ message: "Report deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting report", error: (error as Error).message });
    }
};

/**
 * Supprime un terrain.
 * @route DELETE /api/admin/lands/:id
 */
export const deleteLand = async (req: Request, res: Response): Promise<void> => {
    try {


        const landId: string = req.params.id;

        const land: ILand | null = await Land.findById(landId);
        if (!land) {
            res.status(404).json({ message: "Land not found" });
            return;
        }

        await land.deleteOne();
        res.json({ message: "Land deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting land", error: (error as Error).message });
    }
};

export const deleteSport = async (req: Request, res: Response): Promise<void> => {
    try {


        const sportId: string = req.params.id;
        const sport = await Sports.findById(sportId);

        if (!sport) {
            res.status(404).json({ message: "Sport not found" });
            return;
        }

        const landsToDelete = await Land.find({ sport: sport._id });

        await Promise.all(landsToDelete.map(land => land.deleteOne()));
        await sport.deleteOne();
        res.json({ message: "Sport deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting sport", error: (error as Error).message });
    }
}

export const createSport = async (req: Request, res: Response): Promise<void> => {
    try {


        const sportName: string = req.body.sport;

        if (!sportName) {
            res.status(400).json({ message: "Sport name is required" });
            return;
        }

        const newSport = new Sports({ name: sportName,
        ranks: [],
        matchTypes: [],
        levels: []
        });
        await newSport.save();

        res.status(201).json({ message: "Sport created successfully", sport: newSport });
    } catch (error) {
        res.status(500).json({ message: "Error creating sport", error: (error as Error).message });
    }
}

export const updateSport = async (req: Request, res: Response): Promise<void> => {
    try {


        const sportId: string = req.params.id;
        const { sport } = req.body ;

        const sportToUpdate = await Sports.findById(sportId);

        if (!sportToUpdate) {
            res.status(404).json({ message: "Sport not found" });
            return;
        }

        sportToUpdate.name = sport.name;
        sportToUpdate.ranks = sport.ranks;
        sportToUpdate.levels = sport.levels;
        sportToUpdate.matchTypes = sport.matchTypes;

        await sportToUpdate.save();

        res.json({ message: "Sport updated successfully", sport });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Error updating sport", error: (error as Error).message });
    }
}

export const getManagerCalendar = async (req: Request, res: Response): Promise<void> => {
    try {
        const lands = req.body.lands ;
        const calendarData = await getAllSlots(lands);
        res.status(200).json(calendarData);
    } catch (error) {
        console.error("Error fetching manager calendar:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const addSlots = async (req: Request, res: Response): Promise<void> => {
    try {
        const selectedSlots = req.body.slots ;
        const calendarData = await createSlots(selectedSlots);
        res.status(200).json(calendarData);
    } catch (error) {
        console.error("Error fetching manager calendar:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

/**
 * /\ Admin
 * Met à jour un créneau.
 * @route PATCH /api/slots/:id
 */
export const updateSlot = async (req: Request, res: Response): Promise<void> => {
    try {
        const slotId = req.params.id;
        const updateData = req.body.newSlot;
        const slot: ISlot | null = await getSlotById(slotId);
        if (!slot) {
            res.status(404).json({ message: "Slot not found" });
            return;
        }

         await patchSlot(slotId, updateData);
        res.json({ message: "Slot updated successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error updating slot", error: (error as Error).message });
    }
};
/**
 * Supprime un créneau en tant qu'admin.
 * Si des utilisateurs non-admins sont inscrits, leur envoie un mail d'annulation.
 */
export const deleteSlotAdmin = async (req: Request, res: Response): Promise<void> => {
    try {
        const slotId = req.params.id;

        // Vérifier si l'ID est valide
        if (!mongoose.Types.ObjectId.isValid(slotId)) {
            res.status(400).json({ error: "Invalid slot ID format" });
            return;
        }

        // Récupérer le créneau avec les joueurs inscrits
        const slot = await Slot.findById(slotId)
            .populate("playerInitiator", "-password")
            .populate("playerSelection", "-password");

        if (!slot) {
            res.status(404).json({ message: "Slot not found" });
            return;
        }

        // Vérifier si des utilisateurs non-admins sont inscrits sur le créneau
        const participants = slot.playerSelection as mongoose.Types.ObjectId[];

        if (participants.length > 0) {
            // Récupérer les informations des utilisateurs inscrits
            const users = await User.find({ _id: { $in: participants } });

            // Filtrer pour exclure les admins
            const nonAdminUsers = users.filter(user => !user.isAdmin);

            if (nonAdminUsers.length > 0) {
                console.log(`📩 Envoi d'un email d'annulation aux ${nonAdminUsers.length} utilisateurs non-admins.`);

                // Envoi de l'email d'annulation
                await sendCancelSlot(slot);
            }
        }

        // Suppression du créneau après avoir prévenu les utilisateurs
        await deleteSlot(slotId);

        res.status(200).json({ message: "Slot deleted successfully" });
    } catch (error) {
        console.error("❌ Erreur lors de la suppression du créneau :", error);
        res.status(500).json({ message: "Error deleting slot", error: (error as Error).message });
    }
};
export const blacklistUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId: string = req.params.id;

        const user: IUser | null = await User.findById(userId);
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        user.blacklisted = !user.blacklisted ;
        await user.save();

        res.json({ message: "User blacklisted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error blacklisting user", error: (error as Error).message });
    }
}