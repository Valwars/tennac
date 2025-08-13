import { Request, Response } from "express";
import { UserReport, IUserReport } from "../models/UserReport.js";
import { LandReport, ILandReport } from "../models/LandReport.js";

/**
 * Crée un report contre un utilisateur.
 * @route POST /api/reports/user
 */
export const createUserReport = async (req: Request, res: Response): Promise<void> => {
    try {
        const { details } = req.body;
        const {id: toUser} = req.params;
        const fromUser: string = req.body.userId;
        const checkIfUserExist = await UserReport.findOne({fromUser, toUser});

        if(checkIfUserExist){
            res.status(201).json({ message: "Vous avez déjà signalé ce joueur." });
            return;
        }

        if( fromUser === toUser) {
            res.status(400).json({ message: "Vous ne pouvez pas vous ajouter vous même." });
            return;
        }
        const report: IUserReport = new UserReport({ fromUser, toUser, details });
        await report.save();

        res.status(201).json({ message: "User report created successfully", report });
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Erreur lors du signalement de l'utilisateur", error: (error as Error).message });
    }
};

/**
 * Crée un report contre un terrain.
 * @route POST /api/reports/land
 */
export const createLandReport = async (req: Request, res: Response): Promise<void> => {
    try {
        const {  details } = req.body;
        const {id: toLand} = req.params;
        const fromUser: string = req.body.userId; // Récupéré via le middleware `auth`

        if (!toLand) {
            res.status(400).json({ message: "Missing fields: toLand and details are required." });
            return;
        }

        const report: ILandReport = new LandReport({ fromUser, toLand, details });
        await report.save();

        res.status(201).json({ message: "Land report created successfully", report });
    } catch (error) {
        res.status(500).json({ message: "Error creating land report", error: (error as Error).message });
    }
};

/**
 * Récupère les reports créés par l'utilisateur (User & Land Reports).
 * @route GET /api/reports
 */
export const getMyReports = async (req: Request, res: Response): Promise<void> => {
    try {
        const fromUser: string = req.body.userId; // Récupéré via `auth`

        const userReports: IUserReport[] = await UserReport.find({ fromUser }).populate("toUser", "-password");
        const landReports: ILandReport[] = await LandReport.find({ fromUser }).populate("toLand");

        res.json({ userReports, landReports });
    } catch (error) {
        res.status(500).json({ message: "Error retrieving reports", error: (error as Error).message });
    }
};

/**
 * Supprime un report créé par l'utilisateur.
 * @route DELETE /api/reports/:id
 */
export const deleteReport = async (req: Request, res: Response): Promise<void> => {
    try {
        const reportId: string = req.params.id;
        const fromUser: string = req.body.userId; // Récupéré via `auth`

        let report: IUserReport | ILandReport | null = await UserReport.findOne({ _id: reportId, fromUser });
        if (!report) {
            report = await LandReport.findOne({ _id: reportId, fromUser });
        }

        if (!report) {
            res.status(404).json({ message: "Report not found or unauthorized" });
            return;
        }

        await report.deleteOne();
        res.json({ message: "Report deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting report", error: (error as Error).message });
    }
};