import { SlotFilters } from "@/components/Admin/Calendar/SlotFilters.tsx";
import { CalendarProvider, useCalendarContext } from "@/components/Admin/Calendar/CalendarProvider.tsx";
import { ReservationFilters } from "@/components/Admin/Calendar/ReservationFilters.tsx";
import CustomCalendar from "@/components/Admin/Calendar/ManagerCalendar.tsx";
import { SlotDetails } from "@/components/Admin/Calendar/SlotDetails.tsx";
import {useUserContext} from "@/provider/UserProvider.tsx";

const CalendarPageContent = () => {
    const {
        selectedSlots,
        slotDetails,
        confirmReservation
    } = useCalendarContext();

    const {user} = useUserContext();

    if(!user?.isAdmin) return <></>;

    const SidePanelRender = () => {
        if (slotDetails) {
            return <div className="animate-slide-in-right"><SlotDetails /></div>;
        } else {
            if (selectedSlots && selectedSlots.length > 0) {
                return (
                    <div className="lg:col-span-1 animate-fade-in">
                        <ReservationFilters />
                        {selectedSlots.length > 0 && (
                            <div className="mb-4 flex justify-end animate-fade-in">
                                <button
                                    onClick={confirmReservation}
                                    disabled={selectedSlots.length === 0}
                                    className={`py-2 px-6 rounded-md transition-colors transform duration-300 ease-in-out ${
                                        selectedSlots.length === 0
                                            ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                                            : 'bg-green-500 hover:bg-green-600 text-white hover:scale-105'
                                    }`}
                                >
                                    Confirm Reservation
                                </button>
                            </div>
                        )}
                    </div>
                );
            }
        }
        return null;
    };

    return (
        <div className="container mx-auto p-4 animate-fade-in">
            <SlotFilters />
            <div className="flex flex-row">

                    <CustomCalendar />

                <SidePanelRender />
            </div>
        </div>
    );
};

const CalendarPage = () => {
    return (
        <CalendarProvider>
            <CalendarPageContent />
        </CalendarProvider>
    );
};

export default CalendarPage;
