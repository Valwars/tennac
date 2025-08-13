import Wrapper from "@/components/Wrapper.tsx";
import {Loader2} from "lucide-react";
import groupsService from "@/services/groups";
import GroupBtn from "@/components/Users/Functions/Groups/GroupBtn.tsx";
import {Link} from "react-router-dom";


const GroupsPage = () => {

    const {
        data,
        isLoading
    } = groupsService.useFetchGroups();


    return (
        <div className={"h-fit md:h-[calc(100svh-140px)]  lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8 "}>

            <div className={"flex gap-12 items-center mb-4 w-full justify-between"}>
                <h2 className={"hidden lg:block font-extrabold"}>Vos Groupes</h2>
                <GroupBtn user={undefined}/>
            </div>

            <div className={"h-full"}>
                <Wrapper>
                    <>
                        {isLoading && <Loader2 className={"animate-spin mx-auto mt-24"} size={40}/>}
                        {(!isLoading && (data?.length === 0)) && <div className="text-gray-400">Aucun Groupes</div>}
                        <div className="flex flex-wrap gap-5">
                            {data?.map((group) => (
                                <Link
                                    to={`/groups/${group._id}`}
                                    key={group._id as string}
                                    className="items-center flex flex-row border border-gray-200 rounded-lg p-2 px-4 hover:shadow transition-all cursor-pointer"
                                >
                                    <div>
                                        <h4 className="text-lg font-semibold">{group.name}</h4>
                                        <p>{group.users.length} joueurs</p>
                                    </div>
                                </Link>
                            ))}
                        </div>

                    </>
                </Wrapper>
            </div>


        </div>
    );
}

export default GroupsPage;