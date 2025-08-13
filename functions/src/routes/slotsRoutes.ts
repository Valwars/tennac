import express from "express";
import {
    createNewSlot,
    updateSlot,
    getSlot,
    getSlotsByDateAndLandType,
    getSlotsByUser,
    leaveSlot,
    cancelSlot, getSlotsForADay, askToJoinSlot,
} from "../controllers/slotsController.js";
import { auth } from "../middlewares/auth.js";

const router = express.Router();

router.post("/slots", auth, createNewSlot);
router.patch("/slots/:id", auth, updateSlot);
router.get("/slots/:id", getSlot);
router.get("/slots/:landId/:date", getSlotsForADay);
router.get("/slots/date/:date/:type", getSlotsByDateAndLandType);
router.get("/slots/user", auth, getSlotsByUser);
router.post("/slots/:id/leave", auth, leaveSlot);
router.delete("/slots/:id", auth, cancelSlot);
router.post("/slots/:id/join", auth, askToJoinSlot);

export default router;