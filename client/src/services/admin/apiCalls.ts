import axiosClient from "@/services/client.ts";
import { ROUTES } from "@/utils/apiRoutes.ts";
import { LandFormValues } from "@/components/Admin/Lands/LandHandle.tsx";
import {SportFormValues} from "@/components/Admin/Sport/SportForm.tsx";

export const fetchLands = async (type: string): Promise<any[]> => {
    try {
        const response = await axiosClient.get(ROUTES.DYNAMIC_CONTENTS.LANDS(type.toLowerCase()));
        return response.data ?? [];
    } catch (error) {
        throw new Error((error as Error).message);
    }
};

export const patchLand = async (land: LandFormValues, id: string): Promise<any> => {
    try {
        const response = await axiosClient.patch(ROUTES.ADMIN.PATCH_LAND(id), land);
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
};

export const deleteLand = async (id: string): Promise<any> => {
    try {
        const response = await axiosClient.delete(ROUTES.ADMIN.PATCH_LAND(id));
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
};

export const deleteSportAndLands = async (id: string): Promise<any> => {
    try {
        const response = await axiosClient.delete(ROUTES.ADMIN.DELETE_SPORT(id));
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}


export const createSport = async (sport: string): Promise<any> => {
    try {
        const response = await axiosClient.post(ROUTES.ADMIN.CREATE_SPORT, { sport });
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
};

export const updateSport = async (id: string, sport :SportFormValues ): Promise<any> => {
    try {
        const response = await axiosClient.patch(ROUTES.ADMIN.PATCH_SPORT(id), { sport });
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}

export const getAllSlots = async (lands:Object[]) => {
    try {
        const response = await axiosClient.post(ROUTES.ADMIN.GET_SLOTS, {lands});
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}

export const getAllLands = async () => {
    try {
        const response = await axiosClient.get(ROUTES.ADMIN.GET_LANDS);
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}

export const createSlots = async (slots:Object[]) => {
    try {
        const response = await axiosClient.post(ROUTES.ADMIN.CREATE_SLOTS, {slots});
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}

export const updateSlot = async (id:string, newSlot:Object)=> {
    try {
        const response = await axiosClient.patch(ROUTES.ADMIN.UPDATE_SLOT(id), {newSlot});
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}

export const deleteSlot = async (id:string) =>{
    try {
        const response = await axiosClient.delete(ROUTES.ADMIN.DELETE_SLOT(id));
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}

export const fetchReports = async () => {
    try {
        const response = await axiosClient.get(ROUTES.ADMIN.GET_REPORTS);
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}

export const deleteReport = async (id:string) => {
    try {
        const response = await axiosClient.delete(ROUTES.ADMIN.DELETE_REPORT(id));
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}

export const blacklistUser = async (id:string) => {
    try {
        const response = await axiosClient.post(ROUTES.ADMIN.BLACKLIST_USER(id));
        return response.data;
    } catch (error) {
        throw new Error((error as Error).message);
    }
}