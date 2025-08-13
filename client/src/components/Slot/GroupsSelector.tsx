import groupsService from "@/services/groups";
import {CircleMinus, CirclePlus, Loader2} from "lucide-react";
import {useSelectionContext} from "@/hooks/useSelection.tsx";


export const GroupsSelector = () => {

    const {toggleGroupSelection, groups}  = useSelectionContext();

    const { data, isLoading } = groupsService.useFetchGroups();

    if (isLoading)
        return <Loader2 className="animate-spin mt-2" size={30} />;
    if (!isLoading && !data?.length)
        return <div className="text-gray-400">Aucun groupe</div>;

    return (
        <div className="flex flex-wrap gap-4">
            {data?.map((group) => {
                const isGroupSelected = groups.some((g) => g._id === group._id);
                return (
                    <div
                        onClick={() => toggleGroupSelection(group)}
                        key={group._id as string}
                        className="items-center flex flex-row border border-gray-200 rounded-lg p-2 px-4 hover:shadow transition-all cursor-pointer"
                    >
                        <div>
                            <h4 className="text-lg font-semibold">{group.name}</h4>
                            <p>{group.users.length} joueurs</p>
                        </div>
                        <div className="ml-5">
                            {isGroupSelected ? (
                                <CircleMinus size={20} color="red" />
                            ) : (
                                <CirclePlus size={20} />
                            )}
                        </div>
                    </div>
                );
            })}
        </div>

    );
}

export default GroupsSelector;