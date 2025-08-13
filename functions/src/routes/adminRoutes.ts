import express from "express";
import {
    getUserReports,
    getLandReports,
    getAllUsers,
    getAllLands,
    updateLand,
    deleteReport,
    deleteLand,
    deleteSport,
    createSport,
    updateSport,
    getManagerCalendar,
    addSlots,
    updateSlot,
    deleteSlotAdmin,
    getAllReports, blacklistUser
} from "../controllers/adminController.js";
import {adminAuth} from "../middlewares/auth.js";

const router = express.Router();
router.post("/admin/calendar/slots", adminAuth, getManagerCalendar);
router.post("/admin/calendar/createSlots", adminAuth, addSlots);
router.patch("/admin/calendar/slots/:id", adminAuth, updateSlot);
router.delete("/admin/calendar/slots/:id", adminAuth, deleteSlotAdmin);
router.get("/admin/reports/users", adminAuth, getUserReports);
router.get("/admin/reports/lands", adminAuth, getLandReports);
router.get("/admin/users", adminAuth, getAllUsers);
router.get("/admin/lands", adminAuth, getAllLands);
router.get("/admin/reports", adminAuth, getAllReports);
router.patch("/admin/lands/:id", adminAuth, updateLand);
router.delete('/admin/lands/:id', adminAuth, deleteLand);
router.delete("/admin/sports/:id", adminAuth, deleteSport);
router.delete("/admin/reports/:id", adminAuth, deleteReport);
router.post("/admin/sports",adminAuth, createSport);
router.post("/admin/blacklist/:id",adminAuth, blacklistUser);
router.patch("/admin/sports/:id",adminAuth, updateSport);

export default router;