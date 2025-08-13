import sportsService from "@/services/sports";
import Wrapper from "@/components/Wrapper.tsx";
import {Loader2, PlusCircle} from "lucide-react";
import {ISport} from "../../../../functions/src/models/Sports.ts";
import {useEffect, useState} from "react";
import Lands from "@/components/Admin/Lands/Lands.tsx";
import adminServices from "@/services/admin";
import SportForm from "@/components/Admin/Sport/SportForm.tsx";
import {useUserContext} from "@/provider/UserProvider.tsx";


const Sports = () => {

    const {user} = useUserContext();

    const {data :sports , isLoading} = sportsService.useFetchSports();
    const [selectedSport, setSelectedSport] = useState<ISport | null>(null);
    const createSport = adminServices.useCreateSport();

    useEffect(() => {
        if(selectedSport === null && sports?.length){
            setSelectedSport(sports?.[0] ?? null);
        }
    }, [sports]);

    const handleCreateSport = () => {
        const sportName = window.prompt("Nom du sport");
        if (sportName) {
            createSport.mutate(sportName);
        }
    }

    if(!user?.isAdmin) return <></>;

    return (
        <div className={"h-fit md:h-[calc(100svh-140px)]  lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8 "}>
            {isLoading? <Loader2 className={"animate-spin mt-8"} size={30}/> :
                <div className={"flex justify-between items-center"}>

                <div className={"flex items-center"}>
                    {sports?.map((sport : ISport) => (
                        <div key={sport.id} className={`font-semibold text-lg cursor-pointer flex flex-col gap-2 items-center p-2 px-6 rounded-t ${selectedSport?._id === sport._id? "bg-tag text-white " : "bg-white "}`} onClick={() => setSelectedSport(sport)}>
                            {sport.name}
                        </div>
                    ))}
                </div>

                    {createSport.isPending ?  <Loader2 className={"animate-spin mt-8"} size={30}/> :  <button
                        onClick={() => handleCreateSport()}
                        className={"flex flex-row items-center gap-2"}><PlusCircle/>Ajouter un sport</button>}
                </div>}


            <Wrapper>
                 <div className={"h-full overflow-scroll"}> {(isLoading || !selectedSport)? <Loader2 className={"animate-spin mt-8"} size={30}/> :
                  <>  <SportForm
                      sport={selectedSport}
                  />
                    <Lands sport={selectedSport}/></> }
                 </div>
            </Wrapper>
        </div>
    )

}


export default Sports;