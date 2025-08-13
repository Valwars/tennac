import { useUserContext } from "@/provider/UserProvider";
import { useSelectionContext } from "@/hooks/useSelection.tsx";
import UserSimpleCard from "@/components/Users/UserSimpleCard.tsx";

const PlayersSelection: React.FC = () => {
    const { user } = useUserContext();
    const {
        selectedSlot,
        selectedItems,
        toggleSelection,
        isSelecting,
        isLoggedUserOwner
    } = useSelectionContext();


    return (
        <div className="flex flex-wrap gap-4 mt-2">


            {!isLoggedUserOwner && selectedSlot && selectedSlot.playerInitiator
                    ? <UserSimpleCard user={selectedSlot.playerInitiator}/>
                    : user && <UserSimpleCard user={user} />}

            {selectedItems && selectedItems.length > 0 && (
                selectedItems.map((player) => {
                    const isSelected = selectedItems.some(u => u._id === player._id);
                    const selectable = user?._id !== player._id;
                    return (
                        <UserSimpleCard
                            key={player._id as string}
                            user={player}
                            isSelected={isSelected}
                            selectable={selectable && isSelecting}
                            onClick={() => toggleSelection(player)}
                        />
                    );
                })
            )}
        </div>
    );
};

export default PlayersSelection;