import {Link, useParams} from "react-router-dom";
import Wrapper from "@/components/Wrapper.tsx";
import { ArrowLeft } from "lucide-react";
import SlotForm from "@/components/Forms/SlotForm.tsx";
import {SelectionProvider} from "@/hooks/useSelection.tsx";
import SlotDetails from "@/components/Slot/Details.tsx";
import slotsService from "@/services/slots";
import SlotHeader from "@/components/Slot/Header.tsx";


const SlotPage = () => {

    const {landId, date} = useParams();

    const slotHour = new URLSearchParams(window.location.search).get("start");

    if(!landId || !date || !slotHour) return <div>Créneau non disponible</div>

    const {data : slotData, isLoading} = slotsService.useFetchSlot(landId, date);

    const slotDateTime = new Date(`${date}T${slotHour}`);
    const now = new Date();
    const isPast = slotDateTime < now;

    if(isLoading) return <div>Chargement...</div>

    if(!slotData) return <div>Créneau non disponible</div>

    return (
        <SelectionProvider land={landId} slotHour={slotHour} slots={slotData.filledSlots} date={date}>
            <div className={"h-fit md:h-[calc(100svh-140px)]  lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8 "}>
                <div className={"flex gap-12 justify-between items-center mb-4"}>
                    <Link to={"/"} className={"flex flex-row gap-2"}>
                        <ArrowLeft />
                        Retour à l'accueil
                    </Link>
                </div>

                <div className={"grid grid-cols-[1fr] lg:grid-cols-[3fr_10px_1fr] h-fit md:h-full"}>

                        <Wrapper>
                            {isPast ? (
                                <h3 className={"text-center text-xl font-bold  mt-24"}>
                                    Ce créneau est déjà passé
                                </h3>

                                ) : (
                                <div className={"h-full overflow-scroll p-4"}>
                                        <SlotHeader
                                            land_id={slotData.land._id as string}
                                            landName={slotData.land.name} hour={slotData.land.slotDuration} tags={slotData.land.tags} sport={slotData.land.sport as string}/>

                                    <SlotForm />
                                </div>

                            )}

                        </Wrapper>
<div>
</div>

                        <Wrapper>
                            <div className={"h-full overflow-scroll  hidden lg:block"}>
                                <SlotDetails slots={slotData.filledSlots}/>
                            </div>
                        </Wrapper>

                </div>
            </div>
        </SelectionProvider>
    );
};

export default SlotPage;