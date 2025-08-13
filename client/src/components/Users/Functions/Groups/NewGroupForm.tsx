// src/components/Users/Functions/Groups/NewGroupForm.tsx
import IconButton from "@/components/IconButton/IconButton.tsx";
import {ArrowLeft, Loader2} from "lucide-react";
import DisplayUserFavorites from "@/components/Users/Favorites/DisplayUserFavorites.tsx";
import SimpleSearchPlayers from "@/components/Users/SimpleSearchPlayers.tsx";
import DisplaySelection from "@/components/Users/Functions/Groups/DisplaySelection.tsx";
import {useGroupContext} from "@/provider/GroupProvider.tsx";

const NewGroupForm = () => {
    const { handleSelectUser, selectedUsers , selectedDefaultUser,setDisplayNewForm, groupName, setGroupName, createGroup, groupError, isLoading } = useGroupContext();

    return (
        <div className="flex flex-col gap-8">
            <div className="flex w-full justify-between items-start sticky top-0 left-0 bg-white z-10 pt-6">
                {selectedDefaultUser && (
                    <IconButton onClick={() => setDisplayNewForm(false)}>
                        <ArrowLeft />
                        Retour
                    </IconButton>
                )}
                <button onClick={createGroup}
                className={"bg-tag text-white p-2 rounded-md px-4 font-semibold ml-auto"}
                >{isLoading ? <Loader2 className={"animate-spin"}  size={20}/> : "Créer le groupe"}</button>
            </div>

            <div>
                <h3 className="font-semibold text-xl">Nom du groupe</h3>
                <input
                    type="text"
                    className="border border-gray-300 rounded-md p-2 w-full"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                />
                {groupError && <div className="text-red-500 text-sm mt-1">{groupError}</div>}
            </div>

            <div>
                <h3 className="font-semibold text-xl">Joueurs dans le groupe</h3>
                <DisplaySelection />
            </div>

            <div>
                <h3 className="font-semibold text-base mb-2">Joueurs favoris</h3>
                <DisplayUserFavorites handleSelectUser={handleSelectUser} selectedUsers={selectedUsers} />
            </div>

            <div>
                <h3 className="font-semibold text-base">Rechercher</h3>
                <SimpleSearchPlayers  selectedUsers={selectedUsers} handleSelectUser={handleSelectUser}/>
            </div>
        </div>
    );
};

export default NewGroupForm;