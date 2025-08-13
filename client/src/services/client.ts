import axios from "axios";
import {PROTECTED_ROUTES} from "@/utils/apiRoutes.ts";
import {toast} from "react-toastify";

/**
 * Client Axios configuré pour les requêtes de type application/json.
 * @type {AxiosInstance}
 */
const axiosClient = axios.create({
    baseURL: import.meta.env.PROD ? '/api' : import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

// Intercepteur pour ajouter le token d'authentification aux requêtes du apiClient
axiosClient.interceptors.request.use(
    /**
     * Fonction exécutée avant l'envoi de chaque requête.
     * @param {object} config - Configuration de la requête.
     * @returns {object} - Configuration de la requête modifiée.
     */
    async config => {

        // Vérifier si la route de la requête est protégée
        const isProtectedRoute =
            config.url &&
            PROTECTED_ROUTES.some(({ method, path }) => {
                if (config.method?.toUpperCase() !== method) {
                    return false; // On ne vérifie que si la méthode correspond
                }

                if (typeof path === "function") {
                    return config.url?.startsWith(path(""));
                }

                if (path.includes(":")) {
                    // Convertir la route dynamique en regex
                    const routeRegex = new RegExp("^" + path.replace(/:[^/]+/g, "[^/]+") + "$");
                    return routeRegex.test(config.url || "");
                }

                return config.url === path; // Vérification stricte si ce n'est pas une route dynamique
            });

        const token = localStorage.getItem("token"); // Récupérer le token d'authentification

        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`; // Ajouter le token aux headers
        }else if(!token && isProtectedRoute){

            toast.info("Vous devez être connecté pour faire cette action.");
              throw new Error("Vous devez être connecté pour faire cette action.");
        }
        return config;
    },
    /**
     * Fonction exécutée en cas d'erreur lors de la configuration de la requête.
     * @param {object} error - Erreur rencontrée.
     * @returns {Promise<Error>} - Promesse rejetée avec l'erreur.
     */
    error => {
        return Promise.reject(error);
    }
);


export interface ErrorMessage {
    message: string;
}

export default axiosClient;
