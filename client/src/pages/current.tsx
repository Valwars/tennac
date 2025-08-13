import userService from "@/services/users";
import {SelectionProvider} from "@/hooks/useSelection.tsx";
import Wrapper from "@/components/Wrapper.tsx";
import SlotHeader from "@/components/Slot/Header.tsx";
import SlotForm from "@/components/Forms/SlotForm.tsx";
import {formatDate, formatHour} from "@/utils/dateFormat.ts";
import {useUserContext} from "@/provider/UserProvider.tsx";

const CurrentResa = ( ) => {


    const {data, isLoading , isRefetching} = userService.useFetchUserCurrentResa();

    const {user} = useUserContext();

    if(user?.isAdmin) return <></>;

    if(isLoading || isRefetching) return <div>Chargement...</div>

    if(!data) return <div>Aucune réservation en cours</div>


    return (
        <SelectionProvider land={data.land._id as string} slotHour={formatHour(data.slot.startHour)} slots={[data.slot]} date={formatDate(data.slot.day.toString())}>
            <div className={"h-fit md:h-[calc(100svh-100px)]  lg:h-[calc(100svh-80px)] lg:min-h-[700px] pb-8 "}>

                <div className={"h-full"}>

                    <Wrapper>
                            <div className={"h-full overflow-scroll p-4"}>
                                    <SlotHeader
                                        land_id={data.land._id as string}
                                        landName={data.land.name} hour={data.land.slotDuration} tags={data.land.tags}/>

                                <SlotForm />
                            </div>
                    </Wrapper>

                </div>
            </div>
        </SelectionProvider>

    )
}

export  default CurrentResa;