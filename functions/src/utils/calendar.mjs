// Importation du fichier JSON directement
import calendarData from "../assets/calendar-data.json" assert { type: "json" };
console.table(calendarData);
// Création d'une copie en mémoire du fichier JSON
let localCalendarData = calendarData;

// Fonction pour récupérer les données du calendrier depuis la copie en mémoire
const getLocalCalendarData =  () => {
    return localCalendarData;
};

// Fonction pour sauvegarder les données locales dans la copie en mémoire
const saveLocalCalendarData =  (data) => {
    console.table(data)
    localCalendarData = data; // Remplace la copie en mémoire par les nouvelles données
};

export { getLocalCalendarData, saveLocalCalendarData };
