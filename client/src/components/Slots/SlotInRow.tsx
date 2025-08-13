import { Sun, CloudSun, Cloud, CloudRain, CloudDrizzle, CloudLightning, HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";

interface SlotInRowProps {
    time: string;
    day: string;   // Format YYYY-MM-DD, par exemple
    landId: string;
    landName: string;
    isOpenToPublic: boolean;
    playersCount: number;
    weatherCondition?: string; // Ajout du champ météo
}

/**
 * Sélectionne l'icône correspondant à la météo
 * @param weatherCondition - Condition météo sous forme d'identifiant
 * @returns Composant d'icône Lucide-React
 */
export const getWeatherIcon = (weatherCondition: string) => {
    switch (weatherCondition) {
        case "clear":
            return <Sun size={24} className="text-yellow-500" fill="#f0b100" />;
        case "partly_cloudy":
            return <CloudSun size={24} className="text-yellow-500" />;
        case "cloudy":
            return <Cloud size={24} className="text-gray-400" />;
        case "light_rain":
            return <CloudRain size={24} className="text-blue-400" />;
        case "heavy_rain":
            return <CloudDrizzle size={24} className="text-blue-600" />;
        case "storm":
            return <CloudLightning size={24} className="text-purple-600" />;
        default:
            return <HelpCircle size={24} className="text-gray-300" />; // Icône par défaut si la condition est inconnue
    }
};

const SlotInRow: React.FC<SlotInRowProps> = ({ isOpenToPublic, playersCount, time, day, landId, weatherCondition = "unknown" }) => {
    const targetUrl = `/slot/${landId}/${day}?start=${time}`;

    return (
        <Link
            to={targetUrl}
            className={`relative z-1 w-[75px] border flex flex-col items-center gap-2 border-gray-200 rounded-md p-3 text-lg`}
        >
            {playersCount > 1 && (
                <div className={`absolute rounded-full h-7 w-7 text-base flex-row font-bold p-1 -top-2 -right-2 flex justify-center ${isOpenToPublic ? "bg-primary text-white " : "bg-gray-200"} items-center`}>
                    {playersCount}
                </div>
            )}
            {/* Affichage de l'icône météo */}
            {getWeatherIcon(weatherCondition)}
            {time}
        </Link>
    );
};

export default SlotInRow;