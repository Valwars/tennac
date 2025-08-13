import {Link, useLocation} from "react-router-dom";
import {useUserContext} from "@/provider/UserProvider.tsx";
import {
    Loader2,
    Calendar,
    UserSearch,
    LucideVolleyball,
    Signal,
    CalendarSync,
    LogOut, Heart, User, Users, CircleAlert
} from "lucide-react";
import {useEffect, useRef, useState} from "react";
const prodURL = import.meta.env.PROD;
const devURL = import.meta.env.VITE_API_URL;

const  baseURL = (prodURL? '/api' : devURL) + "/complete";


export const NavBar = () => {
    const {user, isLoading} = useUserContext();

    return (
        <header className={"w-full flex flex-row lg:items-end justify-between pt-3 pb-0 px-2 lg:px-12 h-fit"}>
            <div className={"flex flex-col lg:flex-row lg:gap-12 lg:items-end"}>
                <Link to={`${user?.isAdmin ? "/calendar"  :"/"}`} className={"text-xl md:text-4xl !font-bold pb-2 "}>TENN<span className={"text-tag italic"}>AC</span></Link>

                <NavBar2/>
            </div>

            <nav className={"lg:static lg:pb-2 absolute top-3 right-2 shrink-0 pl-2"}>
                {user ? (
                    <UserMenu user={user} />

                    ) : (
                    <ul className={"list-none flex flex-row gap-8 items-center"}>

                        <li>

                            <Link to="/signin"
                                  className={"md:hidden bg-tag p-3 px-4 text-white rounded-lg !font-semibold"}

                            >Se connecter</Link> {/* 🔥 Correction du typo */}

                            <Link to="/signin"
                                className={"hidden md:block"}
                            >Se connecter</Link> {/* 🔥 Correction du typo */}
                        </li>
                        <li className={"md:block hidden"}>
                            <Link to="/signup" className={"block bg-tag p-2 px-4 text-white rounded-lg !font-semibold"}>{ isLoading? <Loader2 className={"animate-spin"}/>: "Créer un compte"}</Link> {/* 🔥 Correction du typo */}
                        </li>
                    </ul>
                )}
            </nav>
        </header>
    );
}
const NavBar2: React.FC = () => {
    const location = useLocation();
    const activeItem = location.pathname;
    const {user} = useUserContext();

    const navItems = user?.isAdmin ? [
            {
                name : "Calendrier",
                path : "/calendar",
                icon: <Calendar size={24} />

            },
            {
                name: "Sports et terrains",
                path:"/sports",
                icon: <LucideVolleyball  size={24}/>
            },
            { name: "Joueurs", path: "/social", icon: <UserSearch size={24} /> },

            {
                name : "Modération/Signalements",
                path : "/moderation",
                icon : <Signal size={24} />
            }
        ]
        :[
        { name: "Réserver", path: "/", icon: <Calendar size={24} /> },
        { name: "Rechercher des partenaires", path: "/social", icon: <UserSearch size={24} /> },
            {name : "Réservation en cours", path : "/current", icon: <CalendarSync size={24} />},
    ];

    return (
        <nav className="w-full  h-fit pt-3 lg:pt-0">
            <ul className="flex flex-row gap-8 lg:gap-12 font-semibold text-base">
                {navItems.map((item) => {
                    const isActive = activeItem === item.path;
                    return (
                        <li
                            key={item.path}
                            className={`w-fit shrink-0 pb-2 transition-opacity duration-300 border-b-2 ${
                                isActive ? "opacity-100 border-black" : "text-gray-500 border-transparent"
                            }`}
                        >
                            <Link to={item.path} className={`flex items-center gap-2 ${isActive ? "font-bold" : ""}`}>

                                            {item.icon}
                                            <span className={"hidden md:block "}>{item.name}</span>

                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};

const UserMenu = ({ user }: { user: any }) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const {logout} = useUserContext();

    // Gestion de la fermeture du modal au clic extérieur
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node) &&
                buttonRef.current &&
                !buttonRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    const handleLogout = () => {
        logout()
    };

    return (
        <div className="relative">
            <button
                ref={buttonRef}
                onClick={() => setIsOpen((prev) => !prev)}
                className="flex gap-4 items-center focus:outline-none"
            >
                <span className="font-semibold">{user.firstName}</span>
                {user.profilePicture ? (
                    <img src={baseURL + "/" + user.profilePicture} alt="Profil" className="h-[45px] w-[45px] shadow bg-gray-200 rounded-full  object-center object-cover" />
                ) : (
                    <div className="h-[45px] w-[45px] bg-gray-200 rounded-full"></div>
                )}
            </button>

            {isOpen && (
                <div
                    ref={menuRef}
                    className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
                >
                    <ul className="py-2">

                        <li>
                            <Link
                                to="/dashboard"
                                className=" px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                onClick={() => setIsOpen(false)}
                            >
                                <User size={20}/>
                                Mon profil
                            </Link>
                        </li>
                        {!user.isAdmin &&
                            <>
                        <li>
                            <Link
                                to="/groups"
                                className=" px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                onClick={() => setIsOpen(false)}
                            >
                                <Users size={20}/>
                              Groupes
                            </Link>
                        </li>

                        <li>
                            <Link
                                to="/favoris"
                                className=" px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                onClick={() => setIsOpen(false)}
                            >
                                <Heart size={20} />
                                Favoris
                            </Link>
                        </li>

                        <li>
                            <Link
                                to="/reports"
                                className=" px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                onClick={() => setIsOpen(false)}
                            >
                                <CircleAlert  size={20}/>
                                Signalements
                            </Link>
                        </li>
                            </>}
                        <li>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-gray-100"
                            >
                                <LogOut size={18} />
                                Déconnexion
                            </button>
                        </li>
                    </ul>
                </div>
            )}
        </div>
    );
};