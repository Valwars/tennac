import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import Wrapper from "@/components/Wrapper.tsx";
import groupsService from "@/services/groups";
import { IUser } from "../../../../functions/src/models/User.ts";
import UserSimpleCard from "@/components/Users/UserSimpleCard.tsx";
import { useEffect, useState } from "react";
import DisplayUserFavorites from "@/components/Users/Favorites/DisplayUserFavorites.tsx";
import SimpleSearchPlayers from "@/components/Users/SimpleSearchPlayers.tsx";
import {useUserContext} from "@/provider/UserProvider.tsx";

const GroupDetails = () => {
    const { id } = useParams();
    const { data, isLoading } = groupsService.useFetchGroupDetails(id || "");
    const { user: loggedUser } = useUserContext();
    const deleteGroup = groupsService.useDeleteGroup();
    const patchGroup = groupsService.usePatchGroup();
    const [isEditing, setIsEditing] = useState(false);
    const [groupName, setGroupName] = useState("");
    const [selectedUsers, setSelectedUsers] = useState<IUser[]>([]);
    const [displayUsers, setDisplayUsers] = useState<IUser[]>([]);

    useEffect(() => {
        if (!isLoading && data) {
            setGroupName(data.name);
            setSelectedUsers(data.users);
            setDisplayUsers(data.users);
        }
    }, [data, isLoading]);

    const handleEdit = () => {
        setIsEditing(!isEditing);
    };

    const handleDelete = () => {
        if (window.confirm("Êtes-vous sûr de vouloir supprimer ce groupe ? Cette action est irréversible.")) {
            deleteGroup.mutate(id || "");
        }
    };

    const handleSaveModifications = () => {
        patchGroup.mutate({
            groupId: id || "",
            users: selectedUsers.map((user) => user._id as string),
            name: groupName
        });
        setDisplayUsers([...selectedUsers]);
        setIsEditing(false);
    };

    const toggleUserSelection = (user: IUser) => {
        if(loggedUser?._id === user?._id) return;

        setSelectedUsers((prev) =>
            prev.some((u) => u._id === user._id)
                ? prev.filter((u) => u._id !== user._id)
                : [...prev, user]
        );
    };

    return (
        <div className={"h-fit md:h-[calc(100svh-140px)] lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8"}>
            <div className={"flex gap-12 justify-between items-center mb-4"}>
                <Link to={"/groups"} className={"flex flex-row gap-2"}>
                    <ArrowLeft />
                    Retour aux groupes
                </Link>
            </div>
            <div className={"h-full"}>
                <Wrapper>
                    <div className={"h-full overflow-scroll"}>
                        {isLoading && <Loader2 className={"animate-spin mx-auto mt-24"} size={40} />}
                        {data && (
                            <div className="items-center flex flex-row rounded-lg p-2 px-4">
                                <div className={"w-full"}>
                                    <div className={"w-full flex justify-between flex-wrap-reverse gap-2"}>
                                        {!isEditing ? (
                                            <h1 className="text-lg font-semibold">{groupName}</h1>
                                        ) : (
                                            <input
                                                type="text"
                                                placeholder="Nom du groupe"
                                                value={groupName}
                                                onChange={(e) => setGroupName(e.target.value)}
                                                className="border rounded-lg p-2 w-[300px] h-fit"
                                            />
                                        )}
                                        <div className={"flex gap-2 shrink-0 h-fit ml-auto"}>
                                            <button
                                                onClick={handleDelete}
                                                className={"border border-red-500 text-red-500 rounded-lg p-2 px-4 transition-all"}
                                            >
                                                {deleteGroup.isPending ? <Loader2 className={"animate-spin"} size={20} /> : "Supprimer"}
                                            </button>
                                            <button
                                                onClick={handleEdit}
                                                className={"border border-tag text-blue-tag rounded-lg p-2 px-4 ml-2 transition-all"}
                                            >
                                                {isEditing ? "Annuler" : "Modifier"}
                                            </button>
                                            {isEditing &&     <button
                                                onClick={handleSaveModifications}
                                                className="mt-4 border border-green-500 text-green-500 ml-2 rounded-lg p-2 px-4 transition-all"
                                            >
                                                Enregistrer
                                            </button>}

                                        </div>
                                    </div>

                                    {isEditing ? (
                                        <div className="mt-4">
                                            <h2 className="text-lg font-semibold">Sélection</h2>
                                            <div className="flex flex-wrap gap-4 mt-2">
                                                {selectedUsers.map((user: IUser) => (
                                                    <UserSimpleCard
                                                        key={user._id as string}
                                                        user={user}
                                                        onClick={() => toggleUserSelection(user)}
                                                        selectable={true}
                                                        isSelected={selectedUsers.includes(user)}
                                                    />
                                                ))}
                                            </div>

                                            <div className={"mt-12"}>
                                                <h3 className="font-semibold text-xl">Joueurs favoris</h3>
                                                <DisplayUserFavorites
                                                    selectedUsers={selectedUsers}
                                                    handleSelectUser={toggleUserSelection}
                                                />
                                            </div>

                                            <div className={"mt-12"}>
                                                <h3 className="font-semibold text-xl">Recherche de joueurs</h3>
                                                <SimpleSearchPlayers
                                                    selectedUsers={selectedUsers}
                                                    handleSelectUser={toggleUserSelection}
                                                />
                                            </div>


                                        </div>
                                    ) : (
                                        <div className={"mt-12"}>
                                            <h2 className="text-lg font-semibold">Membres ({displayUsers.length})</h2>
                                            <div className="flex flex-wrap gap-5 mt-2">
                                                {displayUsers.map((user: IUser) => (
                                                    <UserSimpleCard key={user.id} user={user} isLink={true} />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </Wrapper>
            </div>
        </div>
    );
};

export default GroupDetails;