import axios from "axios";

/**
 * Définition du type des données météo
 */
interface WeatherEntry {
    time: string;
    temperature: number | null;
    precipitation: number | null;
    cloudCover: number | null;
    windSpeed: number | null;
    weatherCondition?: string;
}

/**
 * Vérifie si une date est dans la plage autorisée (jusqu'à 16 jours dans le futur).
 * @param dateStr - Date au format `YYYY-MM-DD`
 * @returns `true` si la date est valide, sinon `false`
 */
const isValidDate = (dateStr: string): boolean => {
    const today = new Date();
    const targetDate = new Date(dateStr);

    const diffInDays = Math.floor((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    return diffInDays >= -1 && diffInDays <= 16;
};

/**
 * Fusionne deux ensembles de données météo en supprimant les doublons
 */
const mergeWeatherData = (pastData: any, futureData: any): WeatherEntry[] => {
    const mergedData: WeatherEntry[] = [];

    const addToMerged = (data: any) => {
        data.time.forEach((time: string, index: number) => {
            if (!mergedData.some(entry => entry.time === time)) {
                mergedData.push({
                    time,
                    temperature: data.temperature_2m?.[index] ?? null,
                    precipitation: data.precipitation?.[index] ?? null,
                    cloudCover: data.cloudcover?.[index] ?? null,
                    windSpeed: data.windspeed_10m?.[index] ?? null,
                });
            }
        });
    };

    addToMerged(pastData);
    addToMerged(futureData);

    return mergedData;
};

/**
 * Récupère la météo horaire pour une date donnée à Toulouse avec Open-Meteo.
 * @param date - Date au format `YYYY-MM-DD`
 */
export const getWeatherCondition = async (date: string): Promise<WeatherEntry[]> => {
    try {
        if (!isValidDate(date)) {
            console.warn(`🚨 La date ${date} est hors de la plage autorisée (max 16 jours).`);
            return Array.from({ length: 24 }, (_, i) => ({
                time: `${date}T${i.toString().padStart(2, "0")}:00:00Z`,
                temperature: null,
                precipitation: null,
                cloudCover: null,
                windSpeed: null,
                weatherCondition: "unknown"
            }));
        }

        const today = new Date().toISOString().split("T")[0];
        const isToday = date === today;
        let weatherData: WeatherEntry[] = [];

        if (isToday) {
            // Deux requêtes : passé (past_days) + futur (start_date)
            const [pastResponse, futureResponse] = await Promise.all([
                axios.get("https://api.open-meteo.com/v1/forecast", {
                    params: {
                        latitude: 43.6045,
                        longitude: 1.4442,
                        hourly: "temperature_2m,precipitation,cloudcover,windspeed_10m",
                        timezone: "auto",
                        past_days: 1, // 🔥 Récupération des données passées
                    }
                }),
                axios.get("https://api.open-meteo.com/v1/forecast", {
                    params: {
                        latitude: 43.6045,
                        longitude: 1.4442,
                        hourly: "temperature_2m,precipitation,cloudcover,windspeed_10m",
                        timezone: "auto",
                        start_date: date,
                        end_date: date
                    }
                })
            ]);

            weatherData = mergeWeatherData(pastResponse.data.hourly, futureResponse.data.hourly);
        } else {
            // Une seule requête pour les dates futures
            const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
                params: {
                    latitude: 43.6045,
                    longitude: 1.4442,
                    hourly: "temperature_2m,precipitation,cloudcover,windspeed_10m",
                    timezone: "auto",
                    start_date: date,
                    end_date: date
                }
            });

            weatherData = response.data.hourly.time.map((time: string, index: number) => ({
                time,
                temperature: response.data.hourly.temperature_2m?.[index] ?? null,
                precipitation: response.data.hourly.precipitation?.[index] ?? null,
                cloudCover: response.data.hourly.cloudcover?.[index] ?? null,
                windSpeed: response.data.hourly.windspeed_10m?.[index] ?? null,
            }));
        }

        console.log("✅ Données météo récupérées :", weatherData);

        // Transformation des données avec une classification météo
        return weatherData.map((entry) => {
            let weatherCondition = "unknown";

            if ((entry.precipitation ?? 0) > 10) {
                weatherCondition = "storm";
            } else if ((entry.precipitation ?? 0) > 2) {
                weatherCondition = "heavy_rain";
            } else if ((entry.precipitation ?? 0) > 0.1) {
                weatherCondition = "light_rain";
            } else if ((entry.cloudCover ?? 0) > 70) {
                weatherCondition = "cloudy";
            } else if ((entry.cloudCover ?? 0) > 30) {
                weatherCondition = "partly_cloudy";
            } else {
                weatherCondition = "clear";
            }

            return { ...entry, weatherCondition };
        });

    } catch (error) {
        console.error("❌ Erreur lors de la récupération des données météo :", error);
        throw new Error("Erreur lors de la récupération des données météo : " + error);
    }
};

