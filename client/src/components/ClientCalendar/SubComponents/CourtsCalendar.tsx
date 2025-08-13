import React from "react";
import SlotHeader from "@/components/Slot/Header";
import SlotInRow from "@/components/Slots/SlotInRow";
import { formatHour } from "@/utils/dateFormat.ts";
import {ILand} from "../../../../../functions/src/models/Land.ts";
import {ISlot} from "../../../../../functions/src/models/Slot.ts";

interface CourtsCalendarProps {
    groupData: {
        land: ILand;
        slots: any[];
    };
    date: string;
}


const CourtsCalendar: React.FC<CourtsCalendarProps> = ({ date, groupData }) => {
    const { land, slots } = groupData;

    return (
        <div className="w-full pt-4 px-3">
            <SlotHeader landName={land.name} hour={land.slotDuration} tags={land.tags} land_id={land._id as string}/>
            <div className="flex flex-row gap-2 mt-3 w-full flex-wrap pb-1">
                {slots.map((slot: ISlot, index: number) => {
                    const timeLabel = formatHour(slot.startHour);

                    return (
                        <SlotInRow key={index} time={timeLabel} landId={land._id as string} day={date} landName={land.name}
                        isOpenToPublic={slot.openToPublic} playersCount={slot.playerSelection.length + 1}
                                   weatherCondition={slot.weatherCondition}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default CourtsCalendar;
