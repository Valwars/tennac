import { useState } from "react";
import IconButton from "@/components/IconButton/IconButton.tsx";
import { Users, EyeOff} from "lucide-react";
import GroupModal from "@/components/Users/Functions/Groups/GroupModal.tsx";
import {GroupProvider} from "@/provider/GroupProvider.tsx";
import {IUser} from "../../../../../../functions/src/models/User.ts";
import {useUserContext} from "@/provider/UserProvider.tsx";

const GroupBtn = ({
                      user,
                  }: {
    user: IUser | undefined;
}) => {
    const {user: loggedUser} = useUserContext();
    const [modalOpen, setModalOpen] = useState(false);


    const toggleModal = () => {
        if(!loggedUser) return;
        setModalOpen((prev) => !prev);
    };

    return (
        <div className="relative">
            <GroupProvider selectedDefaultUser={user}>
                <IconButton onClick={toggleModal}>
                    {modalOpen ? (
                        <>
                            <EyeOff />
                            <div className="hidden lg:block">Masquer</div>
                        </>
                    ) : (
                        <>
                            <Users />
                            <div className="hidden lg:block">Gestion groupe</div>
                        </>
                    )}
                </IconButton>
                {modalOpen && <GroupModal />}
            </GroupProvider>
        </div>
    );
};

export default GroupBtn;