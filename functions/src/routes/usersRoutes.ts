import express from "express";
import {
    register,
    login,
    getUser,
    getAllUsers,
    updateUser,
    getUserDetails,
    getUserSlots,
    requestPasswordReset,
    resetPassword,
    changePassword,
    verifyEmail,
    askForVerif
} from "../controllers/usersController.js";
import { auth } from "../middlewares/auth.js";
import uploadHandler from "../middlewares/uploadHandler.js";

const router = express.Router();

router.post("/auth/register", uploadHandler, register);
router.post("/auth/login", login);
router.post("/auth/ask-for-verif", auth,askForVerif);
router.post("/auth/request-password-reset", requestPasswordReset);
router.post("/auth/reset-password", resetPassword);
router.post("/auth/change-password", auth, changePassword);

router.get("/users", getAllUsers);
router.get("/user", auth, getUser);
router.get("/user/details/:id", getUserDetails);
router.patch("/user/profile", auth, uploadHandler, updateUser);
router.get("/user/resa", auth, getUserSlots);
router.get("/verify-email/:token", verifyEmail);

export default router;