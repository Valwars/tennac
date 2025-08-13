import Selector from "@/components/Filters/Selector.tsx";
import DatePicker from "@/components/Filters/DatePicker.tsx";
import sportsService from "@/services/sports";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const SearchForTimeSlotForm = () => {
    const { data, isLoading } = sportsService.useFetchSports();
    const [searchParams, setSearchParams] = useSearchParams();

    const sportFromUrl = searchParams.get("sport");
    const [selectedSport, setSelectedSport] = useState<string>(sportFromUrl || "");

    useEffect(() => {
        if (data && data.length > 0) {
            const defaultSport = sportFromUrl ? sportFromUrl : data[0]._id.toString();
            setSelectedSport(defaultSport);
            updateURL(defaultSport);
        }
    }, [data, sportFromUrl]);

    const updateURL = (sportId: string) => {
        setSearchParams({ sport: sportId });
    };

    const handleSportChange = (sportId: string) => {
        setSelectedSport(sportId);
        updateURL(sportId);
    };

    return (
        <form className="flex gap-6 items-center">
            {isLoading ? (
                <Loader2 className="animate-spin" size={20} />
            ) : (
                selectedSport && (
                    <Selector
                        options={data ? data.map((sport) => ({ key: sport.name, value: sport._id.toString() })) : []}
                        selected={selectedSport}
                        setSelected={handleSportChange}
                    />
                )
            )}
            <DatePicker />
        </form>
    );
};

export default SearchForTimeSlotForm;