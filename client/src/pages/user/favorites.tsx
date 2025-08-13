import Wrapper from "@/components/Wrapper.tsx";
import favoritesService from "@/services/favorites";
import {Loader2} from "lucide-react";
import UserSimpleCard from "@/components/Users/UserSimpleCard.tsx";


const FavoritesPage = () => {

    const {
        data,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = favoritesService.useInfiniteFetchFavorites();

    const favorites = data?.pages.flat() || [];

    return (
        <div className={"h-fit md:h-[calc(100svh-140px)]  lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8 "}>

            <div className={"gap-12 items-center mb-4 hidden md:flex"}>
                <h2 className={"hidden lg:block font-extrabold"}>Vos partenaires favoris</h2>
            </div>

            <div className={"h-full"}>
                <Wrapper>
                    <>
                        {isLoading && <Loader2 className={"animate-spin mx-auto mt-24"} size={40}/>}
                        {(!isLoading && (!data?.pages || data.pages[0].length === 0)) && <div className="text-gray-400">Aucun Favoris</div>}
                        <div className="flex flex-wrap gap-4">
                            {favorites.map((favorite) => {
                                return (
                                    <UserSimpleCard
                                        key={favorite.id}
                                        user={favorite.userFav}
                                        isSelected={false}
                                        selectable={false}
                                        isLink={true}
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
                    </>
                </Wrapper>
            </div>


        </div>
    );
}

export default FavoritesPage;