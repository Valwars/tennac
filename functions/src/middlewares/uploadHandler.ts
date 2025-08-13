import { Request, Response, NextFunction } from "express";
import upload from "./upload.js";

const uploadHandler = (req: Request, res: Response, next: NextFunction): void => {
    upload.single("file")(req, res, (err: any) => {
        if (err) {
            console.error("Multer error:", err);
            res.status(400).json({ message: "Error uploading file." });
            return;
        }

        // À ce stade, req.body contient déjà tous les champs du formulaire
        console.log("req.body après Multer:", req.body);
        next();
    });
};

export default uploadHandler;