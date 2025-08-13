import axiosClient from "@/services/client.ts";
import {ROUTES} from "@/utils/apiRoutes.ts";
import {ILand} from "../../../../functions/src/models/Land.ts";
import { ISlotPopulated} from "../../../../functions/src/models/Slot.ts";
import {AxiosError} from "axios";

export const fetchGroupedSlots = async (date: string, type: string): Promise<any> => {
    const response = await axiosClient.get(ROUTES.SLOTS.GET_SLOTS_BY_DATE_AND_TYPE(date, type));
    return response.data; // Doit renvoyer un tableau de groupes { land, slots }
};

export interface SlotResponse {
    land : ILand,
    filledSlots : ISlotPopulated[]
}
export const fetchSlot = async (land: string, date: string): Promise<any> => {
    const response = await axiosClient.get(ROUTES.SLOTS.GET_SLOTS_FOR_A_DAY(date, land));
    return response.data as SlotResponse; // Renvoie un créneau
}
export const createSlot = async (slotData: Partial<ISlotPopulated>) => {
    try {
        const response = await axiosClient.post(ROUTES.SLOTS.CREATE_SLOT, slotData);
        return response.data;
    } catch (e) {
        throw new Error(((e as AxiosError).response?.data as any)?.error || "Erreur inconnue lors de la création du créneau");
    }
};

export const leaveSlot = async (id: string) => {
    try {
        const response = await axiosClient.post(ROUTES.SLOTS.LEAVE_SLOT(id));
        return response.data;
    } catch (e) {
        throw new Error(((e as AxiosError).response?.data as any)?.error || "Erreur inconnue lors de la sortie du créneau");
    }
}

export const joinSlot = async (id: string) => {
    try {
        const response = await axiosClient.post(ROUTES.SLOTS.JOIN_SLOT(id));
        return response.data;
    } catch (e) {
        throw new Error(((e as AxiosError).response?.data as any)?.error || "Erreur inconnue lors de la sortie du créneau");
    }
}

export const cancelSlot = async (id:string) => {
    try {
        const response = await axiosClient.delete(ROUTES.SLOTS.CANCEL_SLOT(id));
        return response.data;
    } catch (e) {
        throw new Error(((e as AxiosError).response?.data as any)?.error || "Erreur inconnue lors de la sortie du créneau");
    }
}