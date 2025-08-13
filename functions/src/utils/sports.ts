import {FilterQuery} from "mongoose";
import SportModel, {ISport} from "../models/Sports.js";

/**
 * Récupère tous les sports avec un filtre optionnel, en ne sélectionnant que certains champs.
 * @param filter Filtre MongoDB (ex: { name: "Tennis" }).
 * @returns Liste des sports trouvés avec uniquement _id, name, ranks, levels et matchTypes.
 */
export const getSports = async (filter: FilterQuery<ISport> = {}): Promise<Partial<ISport>[]> => {
    try {
        return await SportModel.find(filter).select("_id name ranks levels matchTypes");
    } catch (error) {
        throw new Error(`Error retrieving sports: ${(error as Error).message}`);
    }
};
