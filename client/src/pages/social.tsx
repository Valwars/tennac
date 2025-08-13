import Parteners from "@/components/Users/Parteners.tsx";


const SocialPage = () => {


    return (
        <div className={"h-fit md:h-[calc(100svh-140px)]  lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8"}>

            <div className={"grid grid-cols-[1fr] h-fit md:h-full gap-6"}>
             <Parteners/>

            </div>

        </div>
    )
};

export default SocialPage;