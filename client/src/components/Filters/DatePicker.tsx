import React, { useContext, useRef } from "react";
import { Calendar } from "lucide-react";
import { DateContext } from "../../provider/DateProvider";

const DatePicker: React.FC = () => {
    const { selectedDate, setSelectedDate } = useContext(DateContext);

    const formatDate = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    const getEndDate = (start: string): string => {
        const startDate = new Date(start);
        startDate.setDate(startDate.getDate() + 7);
        return formatDate(startDate);
    };

    const inputRef = useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedDate(e.target.value);
    };

    const handleClick = () => {
        if (inputRef.current) {
            inputRef.current.showPicker
                ? inputRef.current.showPicker()
                : inputRef.current.click();
        }
    };

    return (
        <div className="relative inline-block h-[40px] cursor-pointer text-sm" onClick={handleClick}>
            <div className="w-full h-full rounded-[10px] border border-black/20 bg-white px-3 flex items-center select-none">
        <span className="flex-grow !text-black">
          {selectedDate} - {getEndDate(selectedDate)}
        </span>
                <div className="w-px h-10 bg-gray-300 mx-3" />
                <Calendar size={16} className="text-gray-500" />
            </div>
            <input
                ref={inputRef}
                type="date"
                value={selectedDate}
                onChange={handleChange}
                className="absolute inset-0 opacity-0 pointer-events-none"
            />
        </div>
    );
};

export default DatePicker;
