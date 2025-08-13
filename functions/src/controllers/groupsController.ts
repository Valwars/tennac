import { Request, Response } from "express";
import { Group, IGroup } from "../models/Group.js";
import { ObjectId } from "mongoose";
/**
 * Crée un nouveau groupe.
 * @route POST /api/groups
 */
export const createGroup = async (req: Request, res: Response): Promise<void> => {
    try {
        const { selectedUsers, groupName, userId } = req.body;

        if (!userId) {
            res.status(400).json({ message: "Creator is required" });
            return;
        }

        const users  = selectedUsers.filter((user: string) => user !== userId);
        const newGroup = new Group({ users, creator: userId, name:groupName });
        await newGroup.save();

        res.status(201).json({ message: "Group created successfully", group: newGroup });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Error creating group", error: (error as Error).message });
    }
};

/**
 * Met à jour les utilisateurs dans un groupe.
 * Seul le créateur du groupe peut le faire.
 * @route PATCH /api/groups/:id/users
 */
export const updateGroupUsers = async (req: Request, res: Response): Promise<void> => {
    try {
        const groupId = req.params.id;
        const { userId, users } = req.body;

        const group: IGroup | null = await Group.findById(groupId);
        if (!group) {
            res.status(404).json({ message: "Group not found" });
            return;
        }

        if (group.creator.toString() !== userId) {
            res.status(403).json({ message: "Only the creator can modify the group" });
            return;
        }

        group.users = users;
        await group.save();

        res.json({ message: "Group updated successfully", group });
    } catch (error) {
        res.status(500).json({ message: "Error updating group", error: (error as Error).message });
    }
};

/**
 * Supprime un groupe.
 * Seul le créateur peut supprimer le groupe.
 * @route DELETE /api/groups/:id
 */
export const deleteGroup = async (req: Request, res: Response): Promise<void> => {
    try {
        const groupId = req.params.id;
        const { userId } = req.body;

        const group: IGroup | null = await Group.findById(groupId);
        if (!group) {
            res.status(404).json({ message: "Group not found" });
            return;
        }

        if (group.creator.toString() !== userId) {
            res.status(403).json({ message: "Only the creator can delete the group" });
            return;
        }

        await group.deleteOne();
        res.json({ message: "Group deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting group", error: (error as Error).message });
    }
};

/**
 * Récupère les groupes auxquels un utilisateur appartient.
 * @route GET /api/groups/user
 */
export const getGroupsByUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.body;

        const groups: IGroup[] = await Group.find({ creator: userId })
            .populate("users", "-password")
            .populate("creator", "-password");

        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving groups", error: (error as Error).message });
    }
};


/**
 * Met à jour les groupes d'un utilisateur.
 * L'utilisateur à mettre à jour est passé dans le body via `userToUpdate`
 * et la liste finale des groupes dans lesquels il doit être membre via `groups` (tableau d'IDs).
 * Seul le retrait est autorisé si l'utilisateur n'est pas créateur.
 * @route PATCH /api/user-groups
 */
export const updateUserGroups = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userToUpdate, groups: desiredGroupIds, userId } = req.body;

        if (!userToUpdate || !Array.isArray(desiredGroupIds)) {
            res.status(400).json({ message: "userToUpdate and groups array are required" });
            return;
        }

        // Récupérer tous les groupes où l'utilisateur est soit le créateur, soit déjà membre
        const groupsToUpdate: IGroup[] = await Group.find({
            $or: [
                { creator: userId },
                { users: userToUpdate }
            ]
        });

        // Pour chaque groupe, ajouter ou retirer l'utilisateur selon la liste désirée
        for (const group of groupsToUpdate) {
            const groupIdStr = (group._id as ObjectId).toString();

            if (desiredGroupIds.includes(groupIdStr)) {
                // Si le groupe doit contenir l'utilisateur et qu'il ne l'est pas, l'ajouter
                if (!group.users.some((u: any) => u.toString() === userToUpdate)) {
                    group.users.push(userToUpdate);
                }
            } else {
                // Si le groupe ne doit plus contenir l'utilisateur,
                // retirer l'utilisateur seulement s'il n'est pas le créateur
                if (group.creator.toString() !== userToUpdate) {
                    group.users = group.users.filter((u: any) => u.toString() !== userToUpdate);
                }
            }
            await group.save();
        }

        res.status(200).json({ message: "User groups updated successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error updating user groups", error: (error as Error).message });
    }
};


export const getGroupDetails = async (req: Request, res: Response): Promise<void> => {
    try {
        const groupId = req.params.id;

        const group: IGroup | null = await Group.findById(groupId)
            .populate("users", "-password")
            .populate("creator", "-password");

        if (!group) {
            res.status(404).json({ message: "Group not found" });
            return;
        }

        res.json(group);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving group details", error: (error as Error).message });
    }
}

export const patchGroup = async (req: Request, res: Response): Promise<void> => {
    try {
        const groupId = req.params.id;
        const { name, users } = req.body;

        const group: IGroup | null = await Group.findById(groupId);
        if (!group) {
            res.status(404).json({ message: "Group not found" });
            return;
        }
        group.name = name;
        group.users = users;
        await group.save();
        res.json({ message: "Group updated successfully", group });
    } catch (error) {
        res.status(500).json({ message: "Error updating group", error: (error as Error).message });
    }
}