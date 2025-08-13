import DaysSelector from "@/components/ClientCalendar/SubComponents/DaysSelector.tsx";
import CourtsGrid from "@/components/ClientCalendar/SubComponents/CourtsGrid.tsx";


const ClientCalendar = () => {
    return (
        <section className={"h-full pt-4 pb-4"}>
            <DaysSelector/>
            <CourtsGrid/>
        </section>
    )
};

export default ClientCalendar;