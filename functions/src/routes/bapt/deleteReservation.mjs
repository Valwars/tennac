import {getLocalCalendarData, saveLocalCalendarData} from "../../utils/calendar.mjs";

const deleteReservation = async (req, res) => {

    try {
        const { id } = req.params;
        const calendarData = getLocalCalendarData();

        const reservationIndex = calendarData.reservations.findIndex(r => r.id === id);
        console.table(calendarData)
        console.log(id)
        if (reservationIndex === -1) {

            return res.status(404).json({ error: 'Reservation not found' });
        }

        calendarData.reservations.splice(reservationIndex, 1);
        saveLocalCalendarData(calendarData);

        res.json({ message: 'Reservation deleted successfully' });
    } catch (error) {
        console.error('Error deleting reservation:', error);
        res.status(500).json({ error: 'Failed to delete reservation' });
    }
};

export { deleteReservation };
