import React from "react";
import Tag from "@/components/Tags/Tag";
import { Clock } from "lucide-react";
import {formatSlotDuration} from "@/utils/dateFormat.ts";
import ReportLand from "@/components/Land/ReportLand.tsx";

interface SlotHeaderProps {
    landName: string;
    hour: number;
    tags: string[];
    sport?: string;
    land_id : string;
}

const SlotHeader: React.FC<SlotHeaderProps> = ({ landName, hour, tags , sport, land_id}) => {
    return (
        <div>
            <div className="flex w-full justify-between items-center gap-2">
                <h3 className="text-3xl font-bold">{landName}</h3>
                <ReportLand land_id={land_id}/>
            </div>
            <div className="flex flex-wrap gap-2 my-1">
                {sport &&  <Tag >{sport}</Tag>}
                {tags && tags.map((tag: string) => (
                    <Tag key={tag}>{tag}</Tag>
                    ))}

                <Tag>
                    <Clock size={17} /> {formatSlotDuration(hour)} / créneau
                </Tag>
            </div>
        </div>
    );
};

export default SlotHeader;