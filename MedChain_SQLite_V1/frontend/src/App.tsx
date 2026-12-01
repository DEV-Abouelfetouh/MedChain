import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Patients from "./pages/Patients";
import StaffManagement from "./pages/StaffManagement";
import Bookings from "./pages/Bookings";
import MySessions from "./pages/MySessions";
import LogRequests from "./pages/LogRequests";

function Shell({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Shell><Overview /></Shell></ProtectedRoute>} />
          <Route path="/patients" element={<ProtectedRoute roles={["admin", "receptionist"]}><Shell><Patients /></Shell></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute roles={["admin", "receptionist"]}><Shell><Bookings /></Shell></ProtectedRoute>} />
          <Route path="/my-sessions" element={<ProtectedRoute roles={["doctor"]}><Shell><MySessions /></Shell></ProtectedRoute>} />
          <Route path="/log-requests" element={<ProtectedRoute roles={["admin", "doctor"]}><Shell><LogRequests /></Shell></ProtectedRoute>} />
          <Route path="/staff/doctors" element={<ProtectedRoute roles={["admin"]}><Shell><StaffManagement kind="doctors" /></Shell></ProtectedRoute>} />
          <Route path="/staff/receptionists" element={<ProtectedRoute roles={["admin"]}><Shell><StaffManagement kind="receptionists" /></Shell></ProtectedRoute>} />
          <Route path="/staff/admins" element={<ProtectedRoute roles={["admin"]}><Shell><StaffManagement kind="admins" /></Shell></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </NotificationProvider>
    </AuthProvider>
  );
}
