import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import HomePage from "@/pages/home.tsx";
import {NavBar} from "@/components/NavBar/NavBar.tsx";
import SocialPage from "@/pages/social.tsx";
import SignIn from "@/pages/auth/signIn.tsx";
import SlotPage from "@/pages/slot.tsx";
import UserPage from "@/pages/user.tsx";
import { DateProvider } from "./provider/DateProvider";
import {UserProvider} from "@/provider/UserProvider.tsx";
import {ToastContainer} from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import {Slide} from "react-toastify";
import SignUp from "@/pages/auth/signUp.tsx";
import Sports from "@/pages/admin/sports.tsx";
import CurrentResa from "@/pages/current.tsx";
import FavoritesPage from "@/pages/user/favorites.tsx";
import GroupsPage from "@/pages/user/groups.tsx";
import ReportsPage from "@/pages/user/reports.tsx";
import GroupDetails from "@/pages/user/groupDetails.tsx";
import ProfilePage from "@/pages/user/profile.tsx";
import ForgetPassPage from "@/pages/auth/request.tsx";
import ResetPage from "@/pages/auth/reset.tsx";
import CalendarPage from "@/pages/admin/gestion.tsx";
import ReportsPageAdmin from "@/pages/admin/moderation.tsx";
import VerifyPage from "@/pages/auth/verify.tsx";

const queryClient = new QueryClient(
    {
        defaultOptions: {
            queries: {
                staleTime: Infinity,
            },
        },
    }
);
const defaultToastOptions = {
    position: "top-center",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
}
function App() {
  return (

      <QueryClientProvider client={queryClient} >
          <UserProvider>
          <DateProvider>
              <ToastContainer
                  {...defaultToastOptions}
                  position={"top-center"}
                  transition={Slide}
              />
              <Router>
                  <NavBar/>
                  <main className={"px-2 lg:px-12 bg-main-bg flex-1 py-4 lg:py-8"}>
                      <Routes>
                          <Route path="/" element={<HomePage/>}/>
                          <Route path="/social" element={<SocialPage/>}/>
                          <Route path="/signin" element={<SignIn/>}/>
                          <Route path="/signup" element={<SignUp />} />
                          <Route path="/slot/:landId/:date" element={<SlotPage/>}/>
                          <Route path="/user/:id" element={<UserPage/>}/>
                          <Route path="/sports" element={<Sports/>}/>
                          <Route path="/current" element={<CurrentResa/>}/>
                          <Route path="/moderation" element={<ReportsPageAdmin/>}/>
                          <Route path="/favoris" element={<FavoritesPage/>}/>
                          <Route path="/groups" element={<GroupsPage/>}/>
                          <Route path="/groups/:id" element={<GroupDetails/>}/>
                          <Route path="/reports" element={<ReportsPage/>}/>
                          <Route path="/dashboard" element={<ProfilePage/>}/>
                          <Route path="/forget" element={<ForgetPassPage/>}/>
                          <Route path="/calendar" element={<CalendarPage/>}/>
                          <Route path="/reset/:token" element={<ResetPage/>}/>
                          <Route path="/verify-email/:token" element={<VerifyPage/>}/>
                      </Routes>
                  </main>
              </Router>
          </DateProvider>
          </UserProvider>
      </QueryClientProvider>

  );
}

export default App;