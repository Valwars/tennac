import { useNavigate, useParams} from "react-router-dom";
import {ArrowLeft, Loader2} from "lucide-react";
import Wrapper from "@/components/Wrapper.tsx";
import UserProfileFull from "@/components/Users/UserProfileFull.tsx";
import userService from "@/services/users";


const UserPage = () => {
    const { id } = useParams(); // Récupère l'id de l'URL
    const {data, isLoading, error, isRefetching} = userService.useFetchUserDetails(id || "") ;
    const navigate = useNavigate();

    return (
        <div className={"h-fit md:h-[calc(100svh-140px)]  lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8"} >
            <div className={"flex gap-12 justify-between items-center mb-4"}>
                <button
                    onClick={() => navigate(-1)}
                    className={"flex flex-row gap-2"}><ArrowLeft />Retour</button>
                {isRefetching && <Loader2 className={"animate-spin"} size={20}/>}

            </div>

            <Wrapper>
                <div className={"h-fit md:h-full overflow-y-scroll "}>

                {error   && <p>{error.message}</p>}
                {isLoading ? <Loader2 className={"animate-spin mx-auto"} size={40}/> : <UserProfileFull user={data}/>}
                </div>
            </Wrapper>
        </div>
    );
}

export default UserPage;