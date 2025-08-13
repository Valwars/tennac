import {useGroupContext} from "@/provider/GroupProvider.tsx";
import UserSimpleCard from "@/components/Users/UserSimpleCard.tsx";

const DisplaySelection = () => {

    const {handleSelectUser, selectedUsers,selectedDefaultUser} = useGroupContext();

    if(selectedUsers.length ===0) return <div className={"text-gray-300"}>Aucun joueur</div>

    return (
        <div className={"flex flex-wrap gap-4"}>
            {
                selectedUsers?.map((user, index) => {
                    const selectable = index !== 0 || !selectedDefaultUser;
                    return <UserSimpleCard key={user._id as string} user={user} isSelected={true}
                                           selectable={selectable} onClick={() => handleSelectUser(user)} />
                })
            }
        </div>
    )

}

export default DisplaySelection;