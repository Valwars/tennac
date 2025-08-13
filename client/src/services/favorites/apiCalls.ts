import axiosClient from "@/services/client.ts";
import {ROUTES} from "@/utils/apiRoutes.ts";
import {IFavoritesPopulated} from "../../../../functions/src/models/Favorite.ts";


export const addInFavorite = async (id: string) => {
    try {
        const response = await axiosClient.post(ROUTES.FAVORITES.ADD_FAVORITE(id),);
        return response.data;
    } catch (e) {
        throw new Error((e as SyntaxError).message);
    }
}

export const getFavorites = async (pageParam : number) => {
    try {
        const response = await axiosClient.get(ROUTES.FAVORITES.GET_FAVORITES,  {
            params: { skip: (pageParam  -1)* 15, limit: 15 },
        });
        return response.data as IFavoritesPopulated[];
    } catch (e) {
        throw new Error((e as SyntaxError).message);
    }
}