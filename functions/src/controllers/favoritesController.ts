import { Request, Response } from "express";
import {Favorites, IFavorites} from "../models/Favorite.js";

/**
 * Ajoute un utilisateur aux favoris.
 * @route POST /api/favorites
 */
export const addFavorite = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.body;
        const userFav = req.params.id;
        if (!userId || !userFav) {
            res.status(400).json({ message: "Both user and userFav are required" });
            return;
        }

        if( userId === userFav) {
            res.status(400).json({ message: "Vous ne pouvez pas vous ajouter vous même." });
            return;
        }

        // Vérifier si l'utilisateur est déjà en favoris
        const existingFavorite: IFavorites | null = await Favorites.findOne({ user: userId, userFav });
        if (existingFavorite) {
            // Si l'utilisateur est déjà en favoris, on supprime le document existant
            await Favorites.findByIdAndDelete(existingFavorite._id);
            res.status(200).json({ message: "User removed from favorites" });
            return;
        }

        const favorite: IFavorites = new Favorites({ user: userId, userFav });
        await favorite.save();

        res.status(201).json({ message: "User added to favorites", favorite });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Error adding favorite", error: (error as Error).message });
    }
};

/**
 * Supprime un utilisateur des favoris.
 * @route DELETE /api/favorites
 */
export const removeFavorite = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId, userFav } = req.body;

        if (!userId || !userFav) {
            res.status(400).json({ message: "Both user and userFav are required" });
            return;
        }

        const favorite: IFavorites | null = await Favorites.findOneAndDelete({ user: userId, userFav });

        if (!favorite) {
            res.status(404).json({ message: "Favorite not found" });
            return;
        }

        res.json({ message: "User removed from favorites" });
    } catch (error) {
        res.status(500).json({ message: "Error removing favorite", error: (error as Error).message });
    }
};


/**
 * Récupère la liste paginée des favoris d'un utilisateur.
 * @route GET /api/favorites/:userId
 */
export const getUserFavorites = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.body;
        // Récupération des paramètres de pagination avec des valeurs par défaut
        const skip = parseInt(req.query.skip as string) || 0;
        const limit = parseInt(req.query.limit as string) || 15;
        console.log(userId);
        console.log(skip);
        console.log(limit);
        const favorites: IFavorites[] = await Favorites.find({ user: userId })
             .skip(skip)
                .limit(limit)
            .populate("userFav", "-password");


        res.json(favorites);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving favorites", error: (error as Error).message });
    }
};