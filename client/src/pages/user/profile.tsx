import Wrapper from "@/components/Wrapper.tsx";
import {useUserContext} from "@/provider/UserProvider.tsx";
import UserProfileFull from "@/components/Users/UserProfileFull.tsx";
import {useState} from "react";
import ChangePasswordForm from "@/components/Forms/ChangePasswordForm.tsx";
import EditUserProfileForm from "@/components/Forms/ EditUserProfileForm.tsx";


const ProfilePage = () => {

    const {user} = useUserContext();
    const [showEditPassword, setShowEditPassword] = useState(false);
    const [editUserProfile, setEditUserProfile] = useState(false);

    return (
        <div className={"h-fit md:h-[calc(100svh-100px)]  lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8 "}>
            <h2 className={"mb-2 hidden md:block"}>Votre profil</h2>
            <div className={"h-full"}>
                <Wrapper>
                    <div className={"h-full overflow-y-auto"}>


                    <div className={"flex gap-2 ml-auto w-fit font-semibold"}>
                        <button
                            className={"block bg-blue-500 text-white px-4 py-2 rounded-md"}
                            onClick={() => setShowEditPassword(!showEditPassword)}
                        >{showEditPassword ? "Annuler" : "Modifier mot de passe"}</button>
                        <button
                            className={"block bg-primary text-white px-4 py-2 rounded-md"}
                            onClick={() => setEditUserProfile(!editUserProfile)}
                        >{editUserProfile ? "Annuler" : "Modifier le profil"}</button>

                    </div>

                    {(!showEditPassword && user && !editUserProfile) &&  <UserProfileFull user={user} />}
                    {(showEditPassword && user) && <ChangePasswordForm onClose={() => setShowEditPassword(false)}/>}
                    {editUserProfile && user && <EditUserProfileForm user={user} onClose={()=>setEditUserProfile(false)}/>}
                    </div>
                </Wrapper>
            </div>


        </div>)
}

export default ProfilePage;