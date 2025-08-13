import { Request, Response } from "express";
import * as bcrypt from "bcryptjs";
import jwt, {JwtPayload} from "jsonwebtoken";
import User, { IUser } from "../models/User.js";
import { createUser, getUserById } from "../utils/users.js";
import {sendConfirmationMail, sendResetRequest} from "../utils/mailSender.js";
import {Favorites} from "../models/Favorite.js";
import {UserReport} from "../models/UserReport.js";
import {Group} from "../models/Group.js";
import { ISlotPopulatedWithLand, Slot} from "../models/Slot.js";
import mongoose from "mongoose";

const jwtSecret: string = process.env.JWT_SECRET || "";
/**
 * Enregistre un nouvel utilisateur.
 * @route POST /api/auth/register
 */
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        // Récupération des données envoyées
        let data: Partial<IUser> = req.body;

        // Si le champ "sports" est présent et est une chaîne, le parser en objet
        if (data.sports && typeof data.sports === "string") {
            try {
                data.sports = JSON.parse(data.sports);
            } catch (err) {
                console.error("Erreur lors du parsing du champ sports :", err);
                // Vous pouvez décider de renvoyer une erreur si le parsing est obligatoire
            }
        }

        console.log("Registering user", data);

        // Vérification de l'unicité de l'email et de sa présence
        const existingUser: IUser | null = await User.findOne({ email: data.email });
        if (existingUser || !data.email) {
            res.status(400).json({ message: "Email already in use." });
            return;
        }

        // Vérification de la présence d'un mot de passe
        if (!data.password) {
            res.status(400).json({ message: "Password is required." });
            return;
        }

        // Hachage du mot de passe
        const hashedPassword: string = await bcrypt.hash(data.password, 10);

        // Si un fichier est uploadé, mise à jour du champ profilePicture
        if (req.file && req.file.filename) {
            data.profilePicture = req.file.filename;
        }

        console.log("Creating user", data);

        // Création de l'utilisateur avec le mot de passe haché
        const newUser: IUser = await createUser({ ...data, password: hashedPassword });

        res.status(201).json({ message: "User registered successfully", user: newUser });

        await sendConfirmationMail(newUser.email, newUser._id);
    } catch (error) {
        console.log("Error registering user", error);
        res.status(500).json({ message: "Error registering user", error: (error as Error).message });
    }
};

/**
 * Authentifie un utilisateur et renvoie un token JWT.
 * @route POST /api/auth/login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        // Vérifier si l'utilisateur existe
        const user: IUser | null = await User.findOne({ email });
        if (!user) {
            res.status(404).json({ message: "Cet utilisateur n'existe pas." });
            return;
        }

        // Vérifier le mot de passe
        const isMatch: boolean = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            res.status(400).json({ message: "Identifiants invalides." });
            return;
        }

        // Générer un token JWT
        const token: string = jwt.sign({ id: user._id, email: user.email, isAdmin:user.isAdmin }, process.env.JWT_SECRET as string, {
            expiresIn: "7d",
        });

        const userWithoutPassword = user.toObject();
        delete userWithoutPassword.password;
        res.json({ message: "Login successful", token, user: userWithoutPassword });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Une erreur c'est produite.", error: (error as Error).message });
    }
};

export const getUserSlots = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.body;

        // Conditions pour un créneau en attente :
        // - La date est postérieure à aujourd'hui,
        //   OU c'est aujourd'hui et l'heure de début est supérieure ou égale à l'heure actuelle.
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const currentHour = now.getHours();


        const pendingSlot = await Slot.findOne({
            $and: [
                {
                    $or: [
                        { playerInitiator: userId },
                        { playerSelection: userId }
                    ]
                },
                {
                    $or: [
                        { day: { $gt: today } },
                        { day: today, startHour: { $gte: currentHour } }
                    ]
                }
            ]
        }).populate("land")
            .populate("playerInitiator")
            .populate("playerSelection")
        ;
        if (!pendingSlot) {
            res.status(404).json({ message: "Slots not found" });
            return;
        }

        res.json({slot : pendingSlot, land : pendingSlot.land});
    } catch (error) {
        res.status(500).json({ message: "Error retrieving slots", error: (error as Error).message });
    }
}
/**
 * Récupère un utilisateur spécifique par ID (depuis le token).
 * @route GET /api/user
 */
export const getUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.body;
        const user: IUser | null = await getUserById(userId);

        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        // Conditions pour un créneau en attente :
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const currentHour = now.getHours();

        const pendingSlot = await Slot.findOne({
            $and: [
                {
                    $or: [
                        { playerInitiator: userId },
                        { playerSelection: userId }
                    ]
                },
                {
                    $or: [
                        { day: { $gt: today } },  // Jour à venir
                        { day: today, startHour: { $gte: currentHour } } // Aujourd'hui mais pas encore commencé
                    ]
                }
            ]
        }).populate("land").populate("playerInitiator").populate("playerSelection");

        if (pendingSlot) {
            user.isUserInAPendingSlot = true;
            user.pendingSlot = pendingSlot as unknown as ISlotPopulatedWithLand;
        }

        const history = await Slot.find({
            $and: [
                {
                    $or: [
                        { playerInitiator: userId },
                        { playerSelection: userId }
                    ]
                },
                {
                    $or: [
                        { day: { $lt: today } }, // Réservations dont la date est passée
                        { day: today, endHour: { $lte: currentHour } } // Ou aujourd'hui mais déjà terminé
                    ]
                }
            ]
        })
            .sort({ day: -1, startHour: -1 }) // Trie par date descendante
            .limit(10) // On prend les 10 derniers
            .populate("land") // On ajoute les détails du terrain
            .populate("playerInitiator")
            .populate("playerSelection");

        user.history = history as unknown as ISlotPopulatedWithLand[];

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving user", error: (error as Error).message });
    }
};
/**
 * Récupère les détails d'un utilisateur spécifique par ID.
 * @route GET /api/user/details/:id
 */
export const getUserDetails = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId: string = req.params.id;
        const user: IUser | null = await getUserById(userId);


        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }
        // check ici si un user est log a la requete, si c'est le cas retourner une version extended avec si il est en fav ou signalé ou fait parti d'un groupe de l'user.
        let token: string | undefined;
        const JWT_SECRET: string = process.env.JWT_SECRET ?? "";

        // Récupérer le token depuis les headers de la requête
        const authHeader: string | undefined = req.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.split(" ")[1];
        }

        if (token) {
            // Vérifier et décoder le token
            const decodedToken: string | JwtPayload = jwt.verify(token, JWT_SECRET);

            // Vérification et assignation de l'ID utilisateur
            if (typeof decodedToken === "string" || !decodedToken.id) {
                res.status(401).json({ message: "Token invalide" });
                return;
            }

            const isUserInFavorite = await Favorites.findOne({user: decodedToken.id, userFav: userId});
            const isUserReported = await UserReport.findOne({fromUser:decodedToken.id, toUser: userId});
            const isUserInGroup = await Group.findOne({ creator: decodedToken.id, users: { $in: userId } });

            user.isUserInFavorite = !!isUserInFavorite;
            user.isUserReported = !!isUserReported;
            user.isUserInGroup = !!isUserInGroup;



        }

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const currentHour = now.getHours();

        const pendingSlot = await Slot.findOne({
            $and: [
                {
                    $or: [
                        { playerInitiator: userId },
                        { playerSelection: userId }
                    ]
                },
                {
                    $or: [
                        { day: { $gt: today } },
                        { day: today, startHour: { $gte: currentHour } }
                    ]
                }
            ]
        }).populate("land").populate("playerInitiator").populate("playerSelection");

        user.pendingSlot = pendingSlot as unknown as ISlotPopulatedWithLand || undefined;


        const history = await Slot.find({
            $and: [
                {
                    $or: [
                        { playerInitiator: userId },
                        { playerSelection: userId }
                    ]
                },
                {
                    $or: [
                        { day: { $lt: today } }, // Réservations dont la date est passée
                        { day: today, endHour: { $lte: currentHour } } // Ou aujourd'hui mais déjà terminé
                    ]
                }
            ]
        })
            .sort({ day: -1, startHour: -1 }) // Trie par date descendante
            .limit(10) // On prend les 10 derniers
            .populate("land") // On ajoute les détails du terrain
            .populate("playerInitiator")
            .populate("playerSelection");

        user.history = history as unknown as ISlotPopulatedWithLand[];


        res.json(user);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving user details", error: (error as Error).message });
    }
};


/**
 * Récupère tous les utilisateurs avec des filtres dynamiques et une pagination.
 * @route GET /api/users
 */
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
    try {
        // Extraction des paramètres de pagination et des autres paramètres de filtre
        const { limit, skip, sport, matchType, niveau, rank, search, isLookingForPartner, ...restQuery } = req.query;
        const filters: Record<string, any> = {
            isAdmin: false, // On ne veut pas les admins
            isAccountVerified : true, // On ne veut pas les comptes non vérifiés
        };

        // Gestion de la recherche sur plusieurs champs
        if (typeof search === "string" && search.trim() !== "") {
            filters.$or = [
                { firstName: { $regex: search, $options: "i" } },
                { lastName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
            ];
        }

        // Gestion des filtres directs avec une recherche insensible à la casse
        const fieldsToFilter = ["username", "email", "description", "gender"];
        fieldsToFilter.forEach((key) => {
            if (typeof restQuery[key] === "string" && restQuery[key].trim() !== "") {
                filters[key] = { $regex: restQuery[key] as string, $options: "i" };
            }
        });

        // Gestion du filtre "interested" (anciennement isLookingForPartner)
        if (typeof sport === "string" && sport.trim() !== "") {
            filters[`sports.${sport}`] = { $exists: true };

            if (typeof isLookingForPartner === "string" && isLookingForPartner.trim() !== "") {
                filters[`sports.${sport}.interested`] = isLookingForPartner === "true" ? "true" :"";
            }

            if (typeof matchType === "string" && matchType.trim() !== "" && matchType !== "all") {
                filters[`sports.${sport}.matchTypes`] = matchType;
            }

            if (typeof niveau === "string" && niveau.trim() !== "" && niveau !== "all") {
                filters[`sports.${sport}.levels`] = niveau;
            }

            if (typeof rank === "string" && rank.trim() !== "" && rank !== "all") {
                filters[`sports.${sport}.ranks`] = rank;
            }
        }

        // Gestion de la pagination
        const parsedLimit = limit ? parseInt(limit as string, 10) : 20; // Limite par défaut de 20
        const parsedSkip = skip ? parseInt(skip as string, 10) : 0; // Skip par défaut à 0

        // Récupération des utilisateurs depuis la base de données avec pagination et filtres
        const users: IUser[] = await User.find(filters)
            .skip(parsedSkip)
            .limit(parsedLimit);

        res.json(users);
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des utilisateurs",
            error: (error as Error).message,
        });
    }
};
export const updateUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId, ...updateData } = req.body;

        // Vérifie que l'ID est fourni
        if (!userId) {
            res.status(400).json({ message: "User ID is required" });
            return;
        }

        // Si le champ "sports" est présent et est une chaîne, le convertir en objet
        if (updateData.sports && typeof updateData.sports === "string") {
            try {
                updateData.sports = JSON.parse(updateData.sports);
            } catch (err) {
                console.error("Error parsing sports field:", err);
            }
        }

        // Récupère l'utilisateur existant pour vérifier s'il a déjà une photo de profil
        const existingUser = await User.findById(userId);
        if (!existingUser) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        // Si un nouveau fichier a été uploadé...
        if (req.file && req.file.filename) {
            // ...et si l'utilisateur a déjà une photo de profil, la supprimer de GridFS
            if (existingUser.profilePicture) {
                // Vérifier que la connexion à la base de données est bien établie
                const db = mongoose.connection.db;
                if (!db) {
                    throw new Error("Database not connected");
                }
                // Crée un GridFSBucket à partir de la connexion mongoose
                const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: "uploads" });
                // Rechercher les fichiers avec le nom correspondant à l'ancienne photo de profil
                const files = await db
                    .collection("uploads.files")
                    .find({ filename: existingUser.profilePicture })
                    .toArray();
                if (files.length > 0) {
                    for (const file of files) {
                        await bucket.delete(file._id);
                    }
                }
            }
            // Met à jour le champ profilePicture avec le nouveau fichier
            updateData.profilePicture = req.file.filename;
        }

        // Empêche la modification de certains champs sensibles
        const forbiddenFields = ["email", "password", "isAdmin"];
        forbiddenFields.forEach(field => {
            if (updateData[field] !== undefined) {
                delete updateData[field];
            }
        });

        // Mise à jour de l'utilisateur
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        res.json({ message: "User updated successfully", user: updatedUser });
    } catch (error) {
        res.status(500).json({ message: "Error updating user", error: (error as Error).message });
    }
};

export const requestPasswordReset = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            res.status(404).json({ message: "User not found." });
            return;
        }
        const token = jwt.sign({ id: user._id }, jwtSecret as string, { expiresIn: "1h" });
        await sendResetRequest(token,user.email);

        res.json({ message: "Email de réinitialisation envoyé." });
    } catch (error) {
        res.status(500).json({ message: "Error requesting password reset", error: (error as Error).message });
    }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const { token, newPassword } = req.body;
        const decodedToken = jwt.verify(token, jwtSecret as string) as JwtPayload;
        if (!decodedToken.id) {
            res.status(400).json({ message: "Token invalide." });
            return;
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await User.findByIdAndUpdate(decodedToken.id, { password: hashedPassword });
        res.json({ message: "Mot de passe réinitialisé avec succès." });
    } catch (error) {
        res.status(500).json({ message: "Error resetting password", error: (error as Error).message });
    }
};

export const changePassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId, oldPassword, newPassword, confirmNewPassword } = req.body;
        if (newPassword !== confirmNewPassword) {
            res.status(400).json({ message: "Les nouveaux mots de passe ne correspondent pas." });
            return;
        }
        const user = await User.findById(userId);
        if (!user) {
            res.status(404).json({ message: "User not found." });
            return;
        }
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            res.status(400).json({ message: "Ancien mot de passe incorrect." });
            return;
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();
        res.json({ message: "Mot de passe changé avec succès." });
    } catch (error) {
        res.status(500).json({ message: "Error changing password", error: (error as Error).message });
    }
};

/**
 * Vérifie l'adresse email de l'utilisateur à partir d'un token.
 * Le token est passé dans la query string (ex: /verify-email?token=...)
 */
export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
    try {
        const token = req.params.token;
        if (!token || typeof token !== "string") {
            res.status(400).json({ message: "Token is required" });
            return;
        }

        const decoded = jwt.verify(token, jwtSecret) as JwtPayload;
        if (!decoded.id) {
            res.status(400).json({ message: "Invalid token" });
            return;
        }

        const user = await User.findById(decoded.id);
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        // Si l'email est déjà vérifié, on renvoie un message informatif.
        if (user.isAccountVerified) {
            res.status(200).json({ message: "Email already verified" });
            return;
        }

        user.isAccountVerified = true;
        await user.save();

        res.status(200).json({ message: "Email verified successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error verifying email", error: (error as Error).message });
    }
};

export const askForVerif = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.body;

        // Vérification de l'existence de l'utilisateur
        const user = await User.findById(userId);
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }
        // Vérification si l'utilisateur a déjà demandé une vérification
        if (user.isAccountVerified) {
            res.status(400).json({ message: "User already verified" });
            return;
        }
        // Envoi de l'email de vérification
        await sendConfirmationMail(user.email, user._id);
        res.status(200).json({ message: "Verification email sent" });
    } catch (error) {
        res.status(500).json({ message: "Error sending verification email", error: (error as Error).message });
    }
}