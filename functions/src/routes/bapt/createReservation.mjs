import {saveLocalCalendarData, getLocalCalendarData} from "../../utils/calendar.mjs";

const createReservation = async (req, res) => {
    try {
        const newReservation = req.body;
        const calendarData = getLocalCalendarData();

        // Basic validation
        if (!newReservation.title || !newReservation.start || !newReservation.end || !newReservation.courtId) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check for time conflicts
        const hasConflict = calendarData.reservations.some(reservation =>
            reservation.courtId === newReservation.courtId &&
            new Date(reservation.start) < new Date(newReservation.end) &&
            new Date(reservation.end) > new Date(newReservation.start)
        );

        if (hasConflict) {
            return res.status(409).json({ error: 'Time slot already booked' });
        }

        // Add the new reservation
        calendarData.reservations.push({
            ...newReservation,
            id: String(Date.now()) // Generate a unique ID
        });

        saveLocalCalendarData(calendarData);
        res.status(201).json(newReservation);
    } catch (error) {
        console.error('Error creating reservation:', error);
        res.status(500).json({ error: 'Failed to create reservation' });
    }
};

export {createReservation}