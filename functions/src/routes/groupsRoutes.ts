import express from "express";
import {
    createGroup,
    updateGroupUsers,
    deleteGroup,
    getGroupsByUser, updateUserGroups,
    getGroupDetails, patchGroup
} from "../controllers/groupsController.js";
import {auth} from "../middlewares/auth.js";

const router = express.Router();

router.post("/groups", auth,createGroup);
router.patch("/groups/:id/users",auth, updateGroupUsers);
router.delete("/groups/:id",auth, deleteGroup);
router.get("/groups/user", auth, getGroupsByUser);
router.patch("/groups/user", auth, updateUserGroups);
router.get("/groups/:id", auth, getGroupDetails);
router.patch("/groups/:id", auth, patchGroup);
export default router;