import { createContext, useState, ReactNode } from 'react';

interface DateContextProps {
    selectedDate: string;
    setSelectedDate: (date: string) => void;
}

export const DateContext = createContext<DateContextProps>({
    selectedDate: new Date().toISOString().split('T')[0],
    setSelectedDate: () => {},
});

export const DateProvider = ({ children }: { children: ReactNode }) => {
    const [selectedDate, setSelectedDate] = useState<string>(
        new Date().toISOString().split('T')[0]
    );

    return (
        <DateContext.Provider value={{ selectedDate, setSelectedDate }}>
            {children}
        </DateContext.Provider>
    );
};
