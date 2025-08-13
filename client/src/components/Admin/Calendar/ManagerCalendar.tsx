import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { CalendarData } from "@/hooks/useCalendar.ts";
import {EventClickArg} from "@fullcalendar/core";
import {useCalendarContext} from "@/components/Admin/Calendar/CalendarProvider.tsx";
interface Coord {
    row: number;
    col: number;
}


const CustomCalendar = () => {
    const { filteredSlots:slots, selectedSlots, updateSelectedSlots, isLoading, setSlotDetails, slotDetails} = useCalendarContext();
    const [selectedCoords, setSelectedCoords] = useState<Coord[]>([]);
    const [dragging, setDragging] = useState(false);
    const [startCoord, setStartCoord] = useState<Coord | null>(null);
    const [rowHeight, setRowHeight] = useState(20);
    const [colWidth, setColWidth] = useState(100);
    const [firstColWidth, setFirstColWidth] = useState(50);
    const [numRows, setNumRows] = useState(30);
    const [numCols, setNumCols] = useState(8);

    // Create combined events array with different colors
    const events = [
        ...slots.map(slot => ({
            id: slot._id,
            title: slot.type || "Available Slot",
            start: slot.startTime,
            end: slot.endTime,
            land: slot.land,
            playerSelection: slot.playerSelection || [],
            openToPublic: slot.openToPublic || "false",
            playerInitiator: slot.playerInitiator || "",
            type: slot.type || "Available",
            startTime: slot.startTime,
            endTime: slot.endTime,
            backgroundColor: '#3788d8', // Bleu pour les créneaux disponibles
            borderColor: '#3788d8'
        })),
        ...selectedSlots.map(slot => ({
            id: slot._id + "-selected",
            title: slot.type || "Selected Slot",
            start: slot.startTime,
            end: slot.endTime,
            land: slot.land,
            playerSelection: slot.playerSelection || [],
            openToPublic: slot.openToPublic || "false",
            playerInitiator: slot.playerInitiator || "",
            type: slot.type || "Selected",
            startTime: slot.startTime,
            endTime: slot.endTime,
            backgroundColor: '#FF8C00', // Orange pour les créneaux sélectionnés
            borderColor: '#FF8C00',
            selected:true
        }))
    ];


    const syncDimensions = () => {
        const timeGridBody = document.querySelector('.fc-timegrid-body') as HTMLElement;
        const timeGridCols = document.querySelector('.fc-timegrid-cols') as HTMLElement;
        const firstCol = document.querySelector('.fc-timegrid-axis') as HTMLElement;
        const tableRows = document.querySelectorAll('.fc-timegrid-body .fc-timegrid-slot').length / 2;

        if (timeGridBody && timeGridCols && firstCol) {
            setRowHeight(timeGridBody.clientHeight / tableRows);
            setColWidth(timeGridCols.clientWidth / timeGridCols.querySelectorAll('.fc-timegrid-col').length);
            setFirstColWidth(firstCol.getBoundingClientRect().width);
            setNumRows(tableRows);
            setNumCols(timeGridCols.querySelectorAll('.fc-timegrid-col').length);
        }
    };

    const getColumnIndexFromCursor = (event: MouseEvent) => {
        const timeGridCols = document.querySelector('.fc-timegrid-cols') as HTMLElement;
        const colElements = timeGridCols?.querySelectorAll('.fc-timegrid-col') as NodeListOf<HTMLElement>;
        if (colElements && colElements.length > 0) {
            let offsetX = event.clientX - timeGridCols.getBoundingClientRect().left;
            let cumulativeWidth = 0;

            for (let i = 0; i < colElements.length; i++) {
                const colWidth = colElements[i].getBoundingClientRect().width;
                cumulativeWidth += colWidth;

                if (offsetX < cumulativeWidth) {
                    return i - 1;
                }
            }
        }
        return -1;
    };

    const getRowIndexFromCursor = (event: MouseEvent) => {
        const timeGridBody = document.querySelector('.fc-timegrid-body') as HTMLElement;
        const rowElements = timeGridBody?.querySelectorAll('.fc-timegrid-slot') as NodeListOf<HTMLElement>;

        if (rowElements && rowElements.length > 0) {
            let offsetY = event.clientY - timeGridBody.getBoundingClientRect().top;
            let cumulativeHeight = 0;

            for (let i = 0; i < rowElements.length; i++) {
                const rowHeight = rowElements[i].getBoundingClientRect().height;
                cumulativeHeight += rowHeight / 2;

                if (offsetY < cumulativeHeight) {
                    return Math.floor(i / 2);
                }
            }
        }
        return -1;
    };
    const handleEventClick = (arg: EventClickArg) => {


        const event = arg.event;
        const slot: CalendarData = {
            _id: event.id,
            start: event.start?.toISOString() || "",
            end: event.end?.toISOString() || "",
            startTime: event.start?.toISOString() || "",
            endTime: event.end?.toISOString() || "",
            land: event.extendedProps.land || [],
            playerSelection: event.extendedProps.playerSelection || [],
            openToPublic: event.extendedProps.openToPublic || undefined,
            playerInitiator: event.extendedProps.playerInitiator || undefined,
            type: event.extendedProps.type || "Unknown",
        };
        // if it is an event already registered show more details
        if (!event.extendedProps.selected){
            setSlotDetails(slot);
        }
    };
    const handleMouseDown = (event: MouseEvent) => {

        const colIndex = getColumnIndexFromCursor(event);
        const rowIndex = getRowIndexFromCursor(event);

        if (colIndex >= 0 && rowIndex >= 0) {
            setSlotDetails(undefined);
            setDragging(true);
            setStartCoord({ row: rowIndex, col: colIndex });
            setSelectedCoords([{ row: rowIndex, col: colIndex }]);
        }
    };

    const handleMouseMove = (event: MouseEvent) => {
        if (!dragging || !startCoord) return;
        const colIndex = getColumnIndexFromCursor(event);
        const rowIndex = getRowIndexFromCursor(event);

        if (colIndex >= 0 && rowIndex >= 0) {
            const newSelectedCoords: Coord[] = [];

            const minRow = Math.min(startCoord.row, rowIndex);
            const maxRow = Math.max(startCoord.row, rowIndex);
            const minCol = Math.min(startCoord.col, colIndex);
            const maxCol = Math.max(startCoord.col, colIndex);

            for (let row = minRow; row <= maxRow; row++) {
                for (let col = minCol; col <= maxCol; col++) {
                    newSelectedCoords.push({ row, col });
                }
            }

            setSelectedCoords(newSelectedCoords);
        }
    };

    const handleMouseUp = () => {
        setDragging(false);
        setStartCoord(null);
    };




    useEffect(() => {
        syncDimensions();
        window.addEventListener('resize', syncDimensions);
        document.addEventListener('mousedown', handleMouseDown);
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('resize', syncDimensions);
            document.removeEventListener('mousedown', handleMouseDown);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [dragging]);


    return (
        <div className="relative p-4 bg-white rounded-lg shadow-md max-w-5xl mx-auto">

                <div className="animate-fade-in">

                <FullCalendar

                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    initialView="timeGridWeek"
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'dayGridMonth,timeGridWeek,timeGridDay'
                    }}
                    locale={'fr'}
                    allDaySlot={false}
                    height="auto"
                    events={isLoading ? [] : events}
                    selectable
                    selectMirror={false}
                    select={updateSelectedSlots}
                    slotMinTime="08:00:00"
                    slotMaxTime="22:00:00"
                    eventClick={handleEventClick}
                    eventContent={(eventInfo) => {
                        const type = eventInfo.event.extendedProps.type;
                        const key = eventInfo.event.extendedProps.key || '';
                        const isSelected = eventInfo.event.id === slotDetails?._id;
                        let classContainer = 'bg-blue-500 text-white shadow-sm'
                        if (isSelected) {
                            classContainer = 'bg-green-500 text-white shadow-sm'
                        }
                        return (
                            <div key={key} className={`p-1 rounded-md h-full animate-fade-in ${
                                type === 'selected'
                                    ? 'bg-orange-500 text-white shadow-md'
                                    : classContainer
                            }`}>
                                <div className="flex flex-col h-full justify-between">
                                    <div className="text-xs font-semibold mb-1">{eventInfo.event.title}</div>
                                    <div className="text-xs">{eventInfo.timeText}</div>

                                </div>
                            </div>
                        );
                    }}
                />
                </div>



            {/* Overlay Table */}
            {selectedCoords.length > 1 && dragging &&  ( <div className="absolute bottom-0 p-4 left-0 w-full pointer-events-none z-10">
                <table className="table-fixed w-full border-collapse" style={{ width: colWidth * numCols }}>
                    <tbody>
                    {Array.from({ length: numRows }, (_, rowIndex) => (
                        <tr key={rowIndex} style={{ height: `${rowHeight}px` }}>
                            <td style={{ width: `${firstColWidth}px` }} className="opacity-0"> {/* Première colonne */}
                                {rowIndex === 0 ? '8am' : ''}
                            </td>
                            {Array.from({ length: numCols - 1 }, (_, colIndex) => (
                                <td
                                    key={`${rowIndex}-${colIndex}`}
                                    className={`border border-gray-200 ${
                                        selectedCoords.some((coord) => coord.row === rowIndex && coord.col === colIndex)
                                            ? 'bg-orange-300'
                                            : ''
                                    }`}
                                ></td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            )}
        </div>
    );
};

export default CustomCalendar;