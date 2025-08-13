import {useInfiniteQuery, useMutation} from "@tanstack/react-query";
import {addInFavorite, getFavorites} from "@/services/favorites/apiCalls.ts";
import {IFavoritesPopulated} from "../../../../functions/src/models/Favorite.ts";

const favoritesService = {

    useAddInFavoriteMutation : () => {

        return useMutation({
            mutationFn:addInFavorite,
        });
    },

    useInfiniteFetchFavorites: () => {
        return useInfiniteQuery<IFavoritesPopulated[]>({
            queryKey: ["favorites"],
            queryFn: async ({ pageParam = 1 }) =>await getFavorites(pageParam as number),
            initialPageParam: 1,
            getNextPageParam: (lastPage, allPages) => {
                // Si le dernier lot contient moins de 15 éléments, il n'y a plus de pages
                if (lastPage.length < 15) return undefined;
                // Calculer le prochain skip en additionnant le nombre total d'éléments déjà chargés
                return allPages.flat().length;
            },
            refetchOnWindowFocus: false,
        });
    },
};


export default favoritesService;
