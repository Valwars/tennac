import express from "express";
import {
    addFavorite,
    removeFavorite,
    getUserFavorites,
} from "../controllers/favoritesController.js";
import {auth} from "../middlewares/auth.js";

const router = express.Router();

router.post("/favorites/:id",auth, addFavorite);
router.get("/favorites",auth, getUserFavorites);

export default router;