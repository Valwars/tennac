import express from "express";
import {completeFile} from "../controllers/fileController.js";
const router = express.Router();

router.get("/complete/:filename", completeFile);

export default router;