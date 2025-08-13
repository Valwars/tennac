import favoritesService from "@/services/favorites";
import { Loader2 } from "lucide-react";
import UserSimpleCard from "@/components/Users/UserSimpleCard.tsx";
import {IUser} from "../../../../../functions/src/models/User.ts";

const DisplayUserFavorites = ({
    handleSelectUser,
    selectedUsers,
                              }:{
    handleSelectUser:(user:IUser)=>void,
    selectedUsers:IUser[]
}) => {
    const {
        data,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = favoritesService.useInfiniteFetchFavorites();

    if (isLoading)
        return <Loader2 className="animate-spin mt-2" size={30} />;

    // Si aucune page ou la première page est vide
    if (!data?.pages || data.pages[0].length === 0)
        return <div className="text-gray-400">Aucun Favoris</div>;

    // Aplatir les pages en un seul tableau
    const favorites = data.pages.flat();

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-4">
                {favorites.map((favorite) => {
                    const isSelected = selectedUsers.some(
                        (user) => user._id === favorite.userFav._id
                    );
                    return (
                        <UserSimpleCard
                            key={favorite.id}
                            user={favorite.userFav}
                            isSelected={isSelected}
                            selectable={true}
                            onClick={() => handleSelectUser(favorite.userFav)}
                        />
                    );
                })}
            </div>
            {hasNextPage && (
                <button
                    className=" text-primary mx-auto block mt-4"

                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                >
                    {isFetchingNextPage ?<Loader2 className={"animate-spin"} size={30}/>: "Charger plus"}
                </button>
            )}
        </div>
    );
};

export default DisplayUserFavorites;