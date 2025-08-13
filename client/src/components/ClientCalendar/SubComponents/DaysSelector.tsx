import React, { useContext, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import "dayjs/locale/fr";
import { DateContext } from "../../../provider/DateProvider";
import useMediaQuery from "@mui/material/useMediaQuery";

dayjs.extend(isoWeek);
dayjs.locale("fr");

const DaysSelector: React.FC = () => {
    const { selectedDate, setSelectedDate } = useContext(DateContext);

    // Définition des breakpoints
    const isMdUp = useMediaQuery("(min-width:900px)"); // md et plus
    const isSmUp = useMediaQuery("(min-width:600px)"); // sm et plus
    const isXsUp = useMediaQuery("(min-width:400px)"); // xs et plus

    // Déterminer le nombre de jours à afficher
    const daysToShow = isMdUp ? 7 : isSmUp ? 4 : isXsUp ? 2 : 1;

    // Définir "aujourd'hui" au début de la journée
    const today = dayjs().startOf("day");

    // État pour stocker le premier jour affiché
    const [startDate, setStartDate] = useState(dayjs(selectedDate).startOf("isoWeek"));

    // 🔹 Si en format téléphone, placer directement sur aujourd’hui
    useEffect(() => {
        if (daysToShow === 1) {
            setStartDate(today);
            setSelectedDate(today.format("YYYY-MM-DD"));
        }
    }, [daysToShow]);

    // Générer les jours affichés
    const days = Array.from({ length: daysToShow }, (_, i) =>
        startDate.add(i, "day")
    );

    // Calculer si la plage précédente serait entièrement passée.
    const candidatePrevStart = startDate.subtract(daysToShow, "day");
    const candidatePrevEnd = candidatePrevStart.add(daysToShow - 1, "day").startOf("day");
    const disablePrevious = candidatePrevEnd.isBefore(today) || (daysToShow === 1 && startDate.isSame(today, "day"));

    // Navigation vers la plage précédente
    const handlePrevious = () => {
        if (disablePrevious) return;
        const newStartDate = startDate.subtract(daysToShow, "day");
        setStartDate(newStartDate);
        // Construire la nouvelle plage de jours
        const newDays = Array.from({ length: daysToShow }, (_, i) =>
            newStartDate.add(i, "day")
        );
        // Sélectionner le premier jour non périmé (si disponible)
        const firstNonPastDay = newDays.find(day => !day.isBefore(today, "day"));
        setSelectedDate(firstNonPastDay ? firstNonPastDay.format("YYYY-MM-DD") : newDays[0].format("YYYY-MM-DD"));
    };

    // Navigation vers la plage suivante
    const handleNext = () => {
        const newStartDate = startDate.add(daysToShow, "day");
        setStartDate(newStartDate);
        // Construire la nouvelle plage de jours
        const newDays = Array.from({ length: daysToShow }, (_, i) =>
            newStartDate.add(i, "day")
        );
        // Sélectionner le premier jour non périmé de la nouvelle plage
        const firstNonPastDay = newDays.find(day => !day.isBefore(today, "day"));
        setSelectedDate(firstNonPastDay ? firstNonPastDay.format("YYYY-MM-DD") : newDays[0].format("YYYY-MM-DD"));
    };

    return (
        <div className="sticky top-0 z-10 bg-white flex items-center w-full px-4 border-b py-4 lg:pt-0 border-gray-200">
            <ChevronLeft
                size={24}
                className={`${
                    disablePrevious
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-gray-700 hover:text-gray-900 cursor-pointer"
                }`}
                onClick={handlePrevious}
            />

            <div className="flex-1 flex justify-evenly">
                {days.map((day) => {
                    const dayStr = day.format("YYYY-MM-DD");
                    const isSelected = dayStr === selectedDate;
                    const isPast = day.isBefore(today, "day");

                    return (
                        <div
                            key={dayStr}
                            onClick={() => {
                                if (!isPast) {
                                    setSelectedDate(dayStr);
                                }
                            }}
                            className={`uppercase font-medium ${
                                isPast
                                    ? "text-gray-400 cursor-not-allowed"
                                    : isSelected
                                        ? "text-primary cursor-pointer"
                                        : "text-gray-800 cursor-pointer"
                            }`}
                        >
                            {day.format("dddd-DD")}
                        </div>
                    );
                })}
            </div>

            <ChevronRight
                size={24}
                className="cursor-pointer text-gray-700 hover:text-gray-900"
                onClick={handleNext}
            />
        </div>
    );
};

export default DaysSelector;