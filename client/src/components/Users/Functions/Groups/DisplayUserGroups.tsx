// src/components/Users/Functions/Groups/DisplayUserGroups.tsx
import groupsService from "@/services/groups";
import { CircleMinus, CirclePlus, Loader2 } from "lucide-react";
import { useGroupContext } from "@/provider/GroupProvider.tsx";
import { useEffect } from "react";

const DisplayUserGroups = () => {
    const {
        selectedUsers,
        groupForDefaultUser,
        handleSelectGroup,
        setGroupForDefaultUser,
        initialGroupForDefaultUser,
        setInitialGroupForDefaultUser,
        saveGroupSelection,
        isLoading: isLoadingGroups,
    } = useGroupContext();
    const { data: groups, isLoading, isRefetching } = groupsService.useFetchGroups();

    useEffect(() => {
        if (groups && !isLoading) {
            const groupsForUserIds: string[] = groups
                .filter((group) =>
                    group.users.some((user) => user._id === selectedUsers[0]._id)
                )
                .map((group) => group._id as string);

            setInitialGroupForDefaultUser(groupsForUserIds);
            setGroupForDefaultUser(groupsForUserIds);
        }
    }, [groups,isLoading]);

    if (isLoading)
        return <Loader2 className="animate-spin mt-2" size={30} />;
    if (!isLoading && !groups?.length)
        return <div className="text-gray-400">Aucun groupe</div>;

    // Comparaison simple des tableaux d'IDs
    const hasChanges =
        JSON.stringify(groupForDefaultUser.sort()) !==
        JSON.stringify(initialGroupForDefaultUser.sort());

    return (
        <div className="flex flex-col gap-4">
            {isRefetching && <Loader2 className="animate-spin" size={30} />}
            <div className="flex flex-wrap gap-4">
                {groups?.map((group) => {

                    const isUserInGroup = groupForDefaultUser.includes(group._id as string);
                    return (
                        <div
                            key={group._id as string}
                            onClick={() => handleSelectGroup(group._id as string)}
                            className="items-center flex flex-row border border-gray-200 rounded-lg p-2 px-4 hover:shadow transition-all cursor-pointer"
                        >
                            <div>
                                <h4 className="text-lg font-semibold">{group.name}</h4>
                                <p>{group.users.length} joueurs</p>
                            </div>
                            <div className="ml-5">
                                {isUserInGroup ? (
                                    <CircleMinus size={20} color="red" />
                                ) : (
                                    <CirclePlus size={20} />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
            {hasChanges && (
                <button
                    disabled={isLoadingGroups}
                    className="sticky bottom-0 left-0 mt-4 bg-tag text-white px-4 py-2 rounded flex item-center justify-center"
                    onClick={saveGroupSelection}
                >
                    {isLoadingGroups ? <Loader2 className={"animate-spin"} size={30}/> : "Sauvegarder"}
                </button>
            )}
        </div>
    );
};

export default DisplayUserGroups;