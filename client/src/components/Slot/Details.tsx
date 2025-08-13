import SlotInDetails from "@/components/Slots/SlotInDetails.tsx";
import {useSelectionContext} from "@/hooks/useSelection.tsx";
import { ISlotPopulated} from "../../../../functions/src/models/Slot.ts";
import {formatHour} from "@/utils/dateFormat.ts";

const SlotDetails = ({
                         slots
                     }:
                     {
                         slots: ISlotPopulated[]
                     }) => {

    const {slotHour} = useSelectionContext();
    return (
        <>

                <>
                    {slots.map((slot) => (
                        <SlotInDetails key={slot._id as string} slot={slot}
                        isOpenToPublic={slot.openToPublic}
                        playersCount={slot.playerSelection.length + 1}
                        isSelected={formatHour(slot.startHour) === slotHour}
                        />
                    ))}
                </>


        </>

    )
}

export default SlotDetails;