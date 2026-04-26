import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";

import Home         from "./pages/Home";
import Login        from "./pages/Login";
import Register     from "./pages/Register";
import Dashboard    from "./pages/dashboard/Dashboard";
import EventCreate  from "./pages/dashboard/EventCreate";
import PendingApprovals from "./pages/dashboard/Approval";
import OrganizerEventsPage from "./pages/dashboard/Organizer_event";
import EventsPage from "./pages/Event/Main_event";
import EventDetailPage from "./pages/Event/Event_detail";
import MyEventsPage from "./pages/dashboard/Registered_event";
import UserManagement from "./pages/dashboard/Admin_management";
import ProfilePage from "./pages/Profile";



function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>

          <Route path="/"          element={<Home />} />
          <Route path="/login"     element={<Login />} />
          <Route path="/register"  element={<Register />} />



          <Route path="/events"            element={<EventsPage/>} />
          <Route path="/events/:eventId"   element={<EventDetailPage/>} />
          <Route path="/my-registrations"  element={<MyEventsPage/>} />

          <Route path="/create-event"      element={<EventCreate />} />
          <Route path="/my-events"         element={<OrganizerEventsPage/>} />

          <Route path="/approvals"         element={<PendingApprovals/>} />
          <Route path="/users"             element={<UserManagement/>} />


          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<ProfilePage/>}/>

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;








