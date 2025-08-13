import express from "express";

import {getAllRegisteredMails, getAllSports, getLands} from "../controllers/dynamicContentController.js";
const router = express.Router();

router.get("/dynamic-content/sports", getAllSports);
router.get("/dynamic-content/registeredMails", getAllRegisteredMails);
router.get("/dynamic-content/lands/:type", getLands);

export default router;