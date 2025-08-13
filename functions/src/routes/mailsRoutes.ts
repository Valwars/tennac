import {verifyEmail} from "../controllers/mailController.js";
import express from "express";
const router = express.Router();

router.get("/auth/verify-email", verifyEmail);
export default router;
