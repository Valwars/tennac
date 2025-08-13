// src/contexts/GroupContext.tsx
import React, { createContext, useContext, useState } from "react";
import { IUser } from "../../../functions/src/models/User.ts";
import groupsService from "@/services/groups";
import {useUserContext} from "@/provider/UserProvider.tsx";

interface GroupContextType {
    selectedUsers: IUser[];
    handleSelectUser: (user: IUser) => void;
    displayNewForm: boolean;
    setDisplayNewForm: React.Dispatch<React.SetStateAction<boolean>>;
    groupName: string;
    setGroupName: React.Dispatch<React.SetStateAction<string>>;
    createGroup: () => void;
    groupError: string | null;
    isLoading: boolean;
    handleSelectGroup: (groupId: string) => void;
    groupForDefaultUser: string[];
    setGroupForDefaultUser: React.Dispatch<React.SetStateAction<string[]>>;
    initialGroupForDefaultUser: string[];
    setInitialGroupForDefaultUser: React.Dispatch<React.SetStateAction<string[]>>;
    saveGroupSelection: () => Promise<void>;
    selectedDefaultUser :IUser | undefined
}

const GroupContext = createContext<GroupContextType | undefined>(undefined);

export const GroupProvider: React.FC<{ selectedDefaultUser: IUser | undefined; children: React.ReactNode }> = ({
                                                                                                       children,
                                                                                                         selectedDefaultUser,
                                                                                                   }) => {
   const {user : loggedUser} = useUserContext();

    const [selectedUsers, setSelectedUsers] = useState<IUser[]>(selectedDefaultUser ? [selectedDefaultUser] : []);
    const [displayNewForm, setDisplayNewForm] = useState<boolean>(!selectedDefaultUser);
    const [groupName, setGroupName] = useState<string>("");
    const [groupError, setGroupError] = useState<string | null>(null);
    const [groupForDefaultUser, setGroupForDefaultUser] = useState<string[]>([]);
    const [initialGroupForDefaultUser, setInitialGroupForDefaultUser] = useState<string[]>([]);

    const createGroupMutation = groupsService.useCreateGroup();
    const updateUserGroupsMutation = groupsService.useUpdateUserGroups(); // Mutation pour sauvegarder

    const handleSelectGroup = (groupId: string) => {
        setGroupForDefaultUser((prev) => {
            if (prev.includes(groupId)) return prev.filter((id) => id !== groupId);
            return [...prev, groupId];
        });
    };

    const handleSelectUser = (user: IUser) => {
        // Empêche la suppression du premier utilisateur (utilisateur par défaut)
        if (selectedDefaultUser && user._id === selectedUsers[0]._id) return;
        if(loggedUser?._id === user?._id) return;
        setSelectedUsers((prev) =>
            prev.some((u) => u._id === user._id) ? prev.filter((u) => u._id !== user._id) : [...prev, user]
        );
    };

    const createGroup = async () => {
        if (createGroupMutation.isPending) return;
        setGroupError(null);
        if (groupName.trim().length < 3) {
            setGroupError("Le nom du groupe doit contenir au moins 3 caractères.");
            return;
        }
        if (selectedUsers.length < 1) {
            setGroupError("Veuillez sélectionner au moins un utilisateur dans le groupe.");
            return;
        }
        await createGroupMutation.mutateAsync({
            groupName,
            selectedUsers: selectedUsers.map((user) => user._id as string),
        });
        setGroupError(null);
        setGroupName("");
        setSelectedUsers(selectedDefaultUser ? [selectedDefaultUser] : []);
        selectedDefaultUser && setDisplayNewForm(false);
    };

    const saveGroupSelection = async () => {
        if (updateUserGroupsMutation.isPending) return;
        try {

            await updateUserGroupsMutation.mutateAsync({
                userToUpdate: selectedDefaultUser?._id as string,
                groups: groupForDefaultUser,
            });
            setInitialGroupForDefaultUser(groupForDefaultUser);
        } catch (error) {
            console.error("Erreur lors de la sauvegarde des groupes :", error);
        }
    };

    return (
        <GroupContext.Provider
            value={{
                selectedUsers,
                handleSelectUser,
                displayNewForm,
                setDisplayNewForm,
                groupName,
                setGroupName,
                createGroup,
                groupError,
                isLoading: createGroupMutation.isPending || updateUserGroupsMutation.isPending,
                handleSelectGroup,
                groupForDefaultUser,
                setGroupForDefaultUser,
                initialGroupForDefaultUser,
                setInitialGroupForDefaultUser,
                saveGroupSelection,
                selectedDefaultUser
            }}
        >
            {children}
        </GroupContext.Provider>
    );
};

export const useGroupContext = (): GroupContextType => {
    const context = useContext(GroupContext);
    if (!context) {
        throw new Error("useGroupContext must be used within a GroupProvider");
    }
    return context;
};