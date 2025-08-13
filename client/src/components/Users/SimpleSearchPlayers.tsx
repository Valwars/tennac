import { useState } from "react";
import userService from "@/services/users";
import {Loader2} from "lucide-react";
import UserSimpleCard from "@/components/Users/UserSimpleCard.tsx";
import {IUser} from "../../../../functions/src/models/User.ts";

const SimpleSearchPlayers = ({
    selectedUsers,
    handleSelectUser,
                             } :{
    selectedUsers: IUser[];
    handleSelectUser: (IUser: any) => void;
}) => {
    const [search, setSearch] = useState<string>("");

    const {
        data,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = userService.useFetchPotentialPartners({ search });

    // Aplatir les pages en un seul tableau
    const players = data?.pages.flat() ?? [];

    return (
        <div>
            <input
                type="text"
                placeholder="Rechercher un joueur..."
                className="border border-gray-300 rounded-md p-2 w-full mb-4"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {isLoading && <Loader2  className="animate-spin" size={30} />}
            {!isLoading && players.length === 0 && <div className="text-gray-300">Aucun joueur trouvé.</div>}

            <div className="flex flex-wrap gap-5">
                {players.map((player) => {
                    const isSelected = selectedUsers.some(
                        (user) => user._id === player._id
                    );
                    return (
                        <UserSimpleCard
                            key={player._id}
                            user={player}
                            isSelected={isSelected}
                            selectable={true}
                            onClick={() => handleSelectUser(player)}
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

export default SimpleSearchPlayers;