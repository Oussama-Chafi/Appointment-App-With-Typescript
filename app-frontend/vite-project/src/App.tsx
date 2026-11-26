import { Route, Routes } from "react-router-dom";
import MainLayouts from "./layouts/MainLayouts";
import Home from "./pages/Home";
import AllDoctors from "./pages/AllDoctors";
import BookAppointment from "./pages/BookAppointment";
import About from "./pages/About";
import Contact from "./pages/Contact";
import ApplyDoctor from "./pages/ApplyDoctor";
import AddSlots from "./pages/AddSlots";
import MySlots from "./pages/MySlots";
import DoctorAppointments from "./pages/DoctorAppointment";
import DoctorProfile from "./pages/DoctorProfile";
import MyAppointmentsPage from "./pages/MyAppointment";
import UserProfilePage from "./pages/UserPage";

function App() {
  return (
    <div>
      <Routes>
        <Route element={<MainLayouts />}>
          <Route path="/" element={<Home />} />
          <Route path={`all-doctors/:speciality?`} element={<AllDoctors />} />
          <Route path={`/doctor/:docId`} element={<BookAppointment />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/app-to-be-doctor" element={<ApplyDoctor />} />
          <Route path="/doctors/add-slots" element={<AddSlots />} />
          <Route path="/doctors/my-slots" element={<MySlots />} />
          <Route
            path="/doctors/my-appointments"
            element={<DoctorAppointments />}
          />
          <Route path="/doctors/doctor-profile" element={<DoctorProfile />} />
          <Route path="/my-appointments" element={<MyAppointmentsPage />} />
          <Route path="/my-profile" element={<UserProfilePage />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
