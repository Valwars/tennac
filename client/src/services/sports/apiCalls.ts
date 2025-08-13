import axiosClient from "@/services/client.ts";
import { ROUTES } from "@/utils/apiRoutes.ts";
import {ISport} from "../../../../functions/src/models/Sports.ts";

export const fetchSports = async (): Promise<any[]> => {
    try {
        const response = await axiosClient.get(ROUTES.DYNAMIC_CONTENTS.SPORTS);
        return response.data.sports as ISport[] ?? [];
    } catch (error) {
        throw new Error((error as Error).message);
    }
};

export const fetchRegisteredMails = async (): Promise<any[]> => {
    try {
        const response = await axiosClient.get(ROUTES.DYNAMIC_CONTENTS.REGISTERED_MAILS);
        return response.data.registeredMails ?? [];
    } catch (error) {
        throw new Error((error as Error).message);
    }
};
