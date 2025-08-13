import  { createContext, useContext, ReactNode } from 'react';
import { UseCalendarReturn } from '@/hooks/useCalendar';
import { useCalendar } from '@/hooks/useCalendar';


interface CalendarProviderProps {
    children: ReactNode;
}

const CalendarContext = createContext<UseCalendarReturn | undefined>(undefined);

export const CalendarProvider = ({ children }: CalendarProviderProps) => {
    const calendarData = useCalendar();

    return (
        <CalendarContext.Provider value={calendarData}>
            {children}
        </CalendarContext.Provider>
    );
};

export const useCalendarContext = (): UseCalendarReturn => {
    const context = useContext(CalendarContext);
    if (context === undefined) {
        throw new Error('useCalendarContext must be used within a CalendarProvider');
    }
    return context;
};