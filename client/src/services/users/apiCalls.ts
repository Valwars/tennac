import {AxiosError} from "axios";
import axiosClient from "@/services/client.ts";
import {ROUTES} from "@/utils/apiRoutes.ts";
import {ILand} from "../../../../functions/src/models/Land.ts";
import {ISlotPopulated} from "../../../../functions/src/models/Slot.ts";
import { IUserReportPopulated} from "../../../../functions/src/models/UserReport.ts";
import { ILandReportPopulated} from "../../../../functions/src/models/LandReport.ts";


export const getUserDetails = async (id: string) => {
    try {
        const response = await axiosClient.get(ROUTES.USERS.GET_USER_DETAILS(id));
        return  response.data;
    }catch (e) {
        throw new Error((e as AxiosError).message);
    }
}

export const reportUser = async ({user_id, details}: {
    user_id: string;
    details?: string; // Détails facultatifs du signalement
}) => {
    try {
        const response = await axiosClient.post(ROUTES.REPORTS.REPORT_USER(user_id), {
            details, // Ajout des détails facultatifs du signalement
        });
        return response.data;
    }catch (e) {
        throw new Error((e as AxiosError).message);
    }
}
export const reportLand = async ({land_id, details}: {
    land_id: string;
    details?: string; // Détails facultatifs du signalement
}) => {
    try {
        const response = await axiosClient.post(ROUTES.REPORTS.REPORT_LAND(land_id), {
            details, // Ajout des détails facultatifs du signalement
        });
        return response.data;
    } catch (e) {
        throw new Error((e as AxiosError).message);
    }
};

interface Report {
    userReports : IUserReportPopulated[];
    landReports : ILandReportPopulated[];
}

export const getUserReports = async () => {
    try {
        const response = await axiosClient.get(ROUTES.REPORTS.GET_USER_REPORTS);
        return response.data as Report;
    }catch (e) {
        throw new Error((e as AxiosError).message);
    }
}


export const getPotentialPartnersInfinite = async ({
                                                       pageParam = 1,
                                                       filters = {}
                                                   }: {
    pageParam?: number;
    filters?: Record<string, any>;
}) => {
    try {
        const response = await axiosClient.get(ROUTES.USERS.GET_USERS, {
            params: {
                skip: (pageParam -1)* 20,
                limit: 20,
                ...filters,
            },
        });
        // On suppose que l’API renvoie un tableau d’utilisateurs.
        return response.data;
    } catch (e) {
        throw new Error((e as AxiosError).message);
    }
};


interface UserCurrentResa {
    land : ILand,
    slot : ISlotPopulated
}

export const fetchUserResa  = async() : Promise<UserCurrentResa>=> {
    try {
        const response = await axiosClient.get(ROUTES.USERS.GET_USER_RESA);
        return response.data;
    }catch (e) {
        throw new Error((e as AxiosError).message);
    }
}