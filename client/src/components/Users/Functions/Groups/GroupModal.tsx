import {PlusCircleIcon} from "lucide-react";
import IconButton from "@/components/IconButton/IconButton.tsx";
import DisplayUserGroups from "@/components/Users/Functions/Groups/DisplayUserGroups.tsx";
import NewGroupForm from "@/components/Users/Functions/Groups/NewGroupForm.tsx";
import {useGroupContext} from "@/provider/GroupProvider.tsx";

const GroupModal = () => {

    const {setDisplayNewForm, displayNewForm } = useGroupContext();

    return (
        <div className={"absolute top-10 shadow right-0 md:right-10 w-[85svw] sm:w-[600px] h-fit max-h-[500px] overflow-auto  z-1 bg-white text-left p-6 pt-0 border border-gray-100 rounded-lg"}>
            {
                displayNewForm ? <NewGroupForm /> :
                    (<div className={"pt-6  flex flex-col gap-8"}>
                        <IconButton className={"w-full justify-center bg-gray-100  p-4 rounded-full"} onClick={() => setDisplayNewForm(true)}>
                            <PlusCircleIcon size={20}/>
                            Créer un nouveau groupe à partir de ce joueur
                        </IconButton>
                        <div>
                            <h3 className={"font-semibold text-xl mb-1"}>Ajouter/retirer des groupes existant</h3>
                            <DisplayUserGroups/>
                        </div>
                    </div>)

            }


        </div>
    );
}

export default GroupModal;