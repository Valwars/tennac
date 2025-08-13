import  { useState, useEffect } from "react";
import {Loader2, PlusCircle} from "lucide-react";
import LandHandle from "@/components/Admin/Lands/LandHandle";
import adminServices from "@/services/admin";
import { ISport } from "../../../../../functions/src/models/Sports";
import { NewILand} from "../../../../../functions/src/models/Land.ts";

const Lands = ({ sport }: { sport: ISport }) => {
    // Fetch lands for the given sport
    const { data: lands, isLoading } = adminServices.useFetchLandsForSport(sport._id as string);

    const [inCreationLands, setInCreationLands] = useState<NewILand[]>([]);

    // When the fetched lands change, clear the list of new lands.
    useEffect(() => {
        setInCreationLands([]);
    }, [lands]);

    const handleAddLand = () => {
        const defaultLand: NewILand = {
            isAvailable: true,
            status: "open",
            name: "Nouveau terrain",
            description: "",
            location: "Adresse inconnue",
            positionOnMap: { lat: 0, long: 0 },
            tags: [],
            hoursStart: 8,
            hoursEnd: 18,
            slotDuration: 1,
            type: sport.name.toLowerCase(),
            sport: sport._id as string,
        };

        setInCreationLands((prev) => [defaultLand, ...prev]);
    };

    // Callback to remove a new land from the list.
    const handleDeleteNewLand = (index: number) => {
        setInCreationLands((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="h-full">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <h2 className="mt-4">
                    {lands?.length} terrains
                </h2>
                <div className="flex gap-12">
                    <button  onClick={handleAddLand}   className={"flex flex-row items-center gap-2"}><PlusCircle/>
                        Ajouter un terrain
                    </button>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-4 mt-4">
                {inCreationLands.map((land, index) => (
                    <LandHandle
                        key={`new-${index}`}
                        land={land}
                        sport={sport}
                        onDelete={() => handleDeleteNewLand(index)}
                    />
                ))}
                {isLoading ? (
                    <Loader2 className="animate-spin mt-8" size={30} />
                ) : (
                    lands?.map((land) => (
                        <LandHandle key={land._id} land={land} sport={sport} />
                    ))
                )}
            </div>
        </div>
    );
};

export default Lands;