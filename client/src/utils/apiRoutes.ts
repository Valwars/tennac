/**
 * 📌 Liste des routes de l'API avec descriptions
 * Ce fichier est destiné aux développeurs clients pour faciliter l'intégration des appels API.
 */

export const ROUTES = {
    ADMIN: {
        GET_REPORTS_USERS: "/admin/reports/users",
        GET_REPORTS_LANDS: "/admin/reports/lands",
        GET_REPORTS : "/admin/reports",
        GET_USERS: "/admin/users",
        GET_SLOTS : "/admin/calendar/slots",
        GET_LANDS: "/admin/lands",
        DELETE_SPORT : (id: string) => `/admin/sports/${id}`,
        PATCH_LAND: (id: string) => `/admin/lands/${id}`,
        DELETE_REPORT: (id: string) => `/admin/reports/${id}`,
        CREATE_SPORT:"/admin/sports",
        CREATE_SLOTS:"/admin/calendar/createSlots",
        UPDATE_SLOT:(id:string) => `/admin/calendar/slots/${id}`,
        DELETE_SLOT:(id:string) => `/admin/calendar/slots/${id}`,
        PATCH_SPORT: (id: string) => `/admin/sports/${id}`,
        BLACKLIST_USER : (id: string) => `/admin/blacklist/${id}`,
    },

    FAVORITES: {
        ADD_FAVORITE: (id :string) =>  `/favorites/${id}`,
        DELETE_FAVORITE: "/favorites",
        GET_FAVORITES: "/favorites",
    },

    GROUPS: {
        CREATE_GROUP: "/groups",
        PATCH_GROUP_USERS: (id: string) => `/groups/${id}/users`,
        DELETE_GROUP: (id: string) => `/groups/${id}`,
        PATCH_USER_GROUPS: "/groups/user",
        GET_USER_GROUPS: "/groups/user",
        GET_GROUP_DETAILS : (id: string) => `/groups/${id}`,
        PATCH_GROUP : (id: string) => `/groups/${id}`,
    },

    REPORTS: {
        REPORT_USER: (id : string) => `/reports/user/${id}`,
        REPORT_LAND:  (id : string) => `/reports/land/${id}`,
        GET_USER_REPORTS: "/reports",
        DELETE_REPORT: (id: string) => `/reports/${id}`,
    },

    SLOTS: {
        CREATE_SLOT: "/slots",
        PATCH_SLOT: (id: string) => `/slots/${id}`,
        GET_SLOT_BY_ID: (id: string) => `/slots/${id}`,
        GET_SLOTS_BY_DATE_AND_TYPE: (date: string, type: string) => `/slots/date/${date}/${type}`,
        GET_USER_SLOTS: "/slots/user",
        GET_SLOTS_FOR_A_DAY: (date: string, landId: string) => `/slots/${landId}/${date}`,
        LEAVE_SLOT: (id: string) => `/slots/${id}/leave`,
        CANCEL_SLOT: (id: string) => `/slots/${id}`,
        JOIN_SLOT: (id: string) => `/slots/${id}/join`,
    },

    USERS: {
        ASK_FOR_VERIF : "/auth/ask-for-verif",
        VERIFY_EMAIL : (token: string) => `/verify-email/${token}`,
        REGISTER: "/auth/register",
        LOGIN: "/auth/login",
        GET_USERS: "/users",
        GET_AUTHENTICATED_USER: "/user",
        GET_USER_DETAILS: (id: string) => `/user/details/${id}`,
        UPDATE_USER: "/user",
        GET_USER_RESA : "/user/resa",
        REQUEST_PASSWORD_RESET: "/auth/request-password-reset",
        RESET_PASSWORD: "/auth/reset-password",
        CHANGE_PASSWORD: "/auth/change-password",
        UPDATE_PROFILE : "/user/profile",
    },

    DYNAMIC_CONTENTS: {
        SPORTS:"/dynamic-content/sports",
        REGISTERED_MAILS:"/dynamic-content/registeredMails",
        LANDS: (type: string) => `/dynamic-content/lands/${type}`,
    }
};

export const PROTECTED_ROUTES = [
    { method: "POST", path: ROUTES.GROUPS.CREATE_GROUP },
    { method: "PATCH", path: ROUTES.GROUPS.PATCH_GROUP_USERS },
    { method: "DELETE", path: ROUTES.GROUPS.DELETE_GROUP },
    { method: "PATCH", path: ROUTES.GROUPS.PATCH_GROUP },

    { method: "POST", path: ROUTES.SLOTS.CREATE_SLOT },
    { method: "PATCH", path: ROUTES.SLOTS.PATCH_SLOT },
    { method: "DELETE", path: ROUTES.SLOTS.CANCEL_SLOT },
    { method: "POST", path: ROUTES.SLOTS.JOIN_SLOT },
    { method: "DELETE", path: ROUTES.SLOTS.LEAVE_SLOT },

    { method: "POST", path: ROUTES.REPORTS.REPORT_USER },
    { method: "POST", path: ROUTES.REPORTS.REPORT_LAND },
    { method: "DELETE", path: ROUTES.REPORTS.DELETE_REPORT },

    { method: "POST", path: ROUTES.USERS.CHANGE_PASSWORD },
    { method: "PATCH", path: ROUTES.USERS.UPDATE_USER },

    { method: "POST", path: ROUTES.FAVORITES.ADD_FAVORITE },
    { method: "DELETE", path: ROUTES.FAVORITES.DELETE_FAVORITE },

    { method: "POST", path: ROUTES.DYNAMIC_CONTENTS.REGISTERED_MAILS },
    { method: "DELETE", path: ROUTES.ADMIN.DELETE_SPORT },
    { method: "PATCH", path: ROUTES.ADMIN.PATCH_LAND },
    { method: "POST", path: ROUTES.ADMIN.CREATE_SPORT },
    { method: "PATCH", path: ROUTES.ADMIN.PATCH_SPORT },
    { method: "DELETE", path: ROUTES.ADMIN.DELETE_REPORT },
    { method: "GET", path: ROUTES.ADMIN.GET_REPORTS_USERS },
    { method: "GET", path: ROUTES.ADMIN.GET_REPORTS_LANDS },
    { method: "GET", path: ROUTES.ADMIN.GET_REPORTS },
    { method: "POST", path: ROUTES.ADMIN.BLACKLIST_USER },

    { method: "GET", path: ROUTES.ADMIN.GET_USERS },

    { method: "GET", path: ROUTES.ADMIN.GET_LANDS },
];