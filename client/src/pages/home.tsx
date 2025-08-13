import SearchForTimeSlotForm from "@/components/Forms/SearchForTimeSlotForm.tsx";
import Wrapper from "@/components/Wrapper.tsx";
import ClientCalendar from "@/components/ClientCalendar/ClientCalendar.tsx";
import {useUserContext} from "@/provider/UserProvider.tsx";


const HomePage = () => {
    const {user} = useUserContext();

    if(user?.isAdmin) return <></>;

    return (
        <div className={"h-fit md:h-[calc(100svh-140px)]  lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8 "}>

            <div className={"flex gap-12 items-center mb-2"}>
                <h2 className={"hidden lg:block font-extrabold"}>Réserver un créneau</h2>
                <SearchForTimeSlotForm/>
            </div>

            <div className={"h-fit md:h-full"}>
                <Wrapper noPaddingTop={true}>
                    <ClientCalendar/>
                </Wrapper>
            </div>


        </div>
    )
};

export default HomePage;