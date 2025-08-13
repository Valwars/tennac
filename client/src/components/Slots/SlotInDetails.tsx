import { ISlotPopulated} from "../../../../functions/src/models/Slot.ts";
import {formatHour} from "@/utils/dateFormat.ts";
import {Link} from "react-router-dom";
import {getWeatherIcon} from "@/components/Slots/SlotInRow.tsx";

const SlotInDetails = ({ slot, isSelected, isOpenToPublic, playersCount }: {
    slot: ISlotPopulated,
    isSelected: boolean,
    isOpenToPublic: boolean,
    playersCount: number
}) => {
    const formattedHour = formatHour(slot.startHour);

    // Récupérer la météo du créneau
    const weatherIcon = getWeatherIcon(slot.weatherCondition || "unknown");

    return (
        <Link to={`?start=${formattedHour}`} className={`w-full block p-6 py-8 font-semibold border-b border-gray-200 ${isSelected ? "text-primary" : ""}`}>
            <div className="flex flex-row items-center gap-3 text-3xl">
                {weatherIcon} {formattedHour}
            </div>
            {(isOpenToPublic && playersCount > 1) ? (
                <p>{playersCount} personnes sur le créneau, ouvert au public.</p>
            ) : (!isOpenToPublic && playersCount > 1) ? (
                <p>Créneau réservé.</p>
            ) : (
                <p>Créneau disponible</p>
            )}
        </Link>
    );
};

export default SlotInDetails;