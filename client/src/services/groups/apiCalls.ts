import axiosClient from "@/services/client.ts";
import {ROUTES} from "@/utils/apiRoutes.ts";
import {IGroup} from "../../../../functions/src/models/Group.ts";


export const getGroups= async () => {
    try {
        const response = await axiosClient.get(ROUTES.GROUPS.GET_USER_GROUPS);
        return response.data as IGroup[];
    } catch (e) {
        throw new Error((e as SyntaxError).message);
    }
}

export const createGroup = async ({
    groupName,
    selectedUsers,
                                  } :{
    groupName : string,
    selectedUsers : string[]
}) => {
    try {
        const response = await axiosClient.post(ROUTES.GROUPS.CREATE_GROUP, {groupName, selectedUsers});
        return response.data;
    } catch (e) {
        throw new Error((e as SyntaxError).message);
    }
}

export const updateUserGroups = async ({
    groups,
    userToUpdate,
    name
} :{
    userToUpdate : string,
    groups : string[]
    name? : string
}) => {
    try {
        const response = await axiosClient.patch(ROUTES.GROUPS.PATCH_USER_GROUPS, {
            userToUpdate,
            groups,
            name
        });
        return response.data;
    } catch (e) {
        throw new Error((e as SyntaxError).message);
    }
}

export const getGroupDetails = async (groupId: string) => {
    try {
        const response = await axiosClient.get(ROUTES.GROUPS.GET_GROUP_DETAILS(groupId));
        return response.data;
    } catch (e) {
        throw new Error((e as SyntaxError).message);
    }
}



export const deleteGroup = async (groupId: string) => {
    try {
        const response = await axiosClient.delete(ROUTES.GROUPS.DELETE_GROUP(groupId));
        return response.data;
    } catch (e) {
        throw new Error((e as SyntaxError).message);
    }
}

export const patchGroup = async ({groupId, name, users} : {
    groupId : string,
    name : string,
    users : string[]
}) => {
    try {
        const response = await axiosClient.patch(ROUTES.GROUPS.PATCH_GROUP(groupId), {
            name,
            users
        });
        return response.data;
    } catch (e) {
        throw new Error((e as SyntaxError).message);
    }
}