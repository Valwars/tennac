import {getLocalCalendarData} from "../../utils/calendar.mjs";

const getCalendar = async (req, res) => {
    try {

        const calendarData = getLocalCalendarData()
        console.table(calendarData);
        // Optional: Add query parameters to filter data
        const { courtId, startDate, endDate } = req.query;

        let filteredReservations = calendarData.reservations;

        if (courtId) {
            filteredReservations = filteredReservations.filter(
                reservation => reservation.courtId === parseInt(courtId)
            );
        }

        if (startDate && endDate) {
            filteredReservations = filteredReservations.filter(
                reservation =>
                    new Date(reservation.start) >= new Date(startDate) &&
                    new Date(reservation.end) <= new Date(endDate)
            );
        }

        res.json({
            courts: calendarData.courts,
            reservations: filteredReservations
        });
    } catch (error) {
        console.error('Error reading calendar data:', error);
        res.status(500).json({
            error: 'Failed to fetch calendar data'
        });
    }
};

export {getCalendar}