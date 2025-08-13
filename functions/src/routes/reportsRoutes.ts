import express from "express";
import {
    createUserReport,
    createLandReport,
    getMyReports,
    deleteReport,
} from "../controllers/reportsController.js";
import { auth } from "../middlewares/auth.js";

const router = express.Router();

router.post("/reports/user/:id", auth, createUserReport);
router.post("/reports/land/:id", auth, createLandReport);
router.get("/reports", auth, getMyReports);
router.delete("/reports/:id", auth, deleteReport);

export default router;