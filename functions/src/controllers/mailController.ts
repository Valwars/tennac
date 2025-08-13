import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import UserModel from "../models/User.js";



/**
 * Vérifie le lien de confirmation d'email.
 * @route GET /api/auth/verify-email
 */
export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
    try {
        const { token } = req.query;

        if (!token) {
            res.status(400).json({ message: "Invalid or missing token" });
            return;
        }
        // Vérifier et décoder le token
        const decoded = jwt.verify(token as string, process.env.JWT_SECRET as string) as { id: string };
        if (!decoded.id) {
            res.status(400).json({ message: "Invalid token" });
            return;
        }

        // Mettre à jour l'utilisateur pour activer son compte
        const user = await UserModel.findOneAndUpdate(
            { _id: decoded.id },
            { isAccountVerified: true },
            { new: true }
        );

        if (!user) {
             res.status(404).json({ message: "User not found" });
            return;
        }

        res.redirect("/"); // redirect to base url (works on prod)
        return;

    } catch (error) {
        res.status(500).json({ message: "Error verifying email", error: (error as Error).message });
        return;
    }
};
