import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Setup from "./pages/Setup";
import WardDashboard from "./pages/WardDashboard";
import PanchayatDashboard from "./pages/PanchayatDashboard";
import OfficerDashboard from "./pages/OfficerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/setup" element={<Setup />} />

      <Route path="/ward" element={<ProtectedRoute roles={["ward"]}><WardDashboard /></ProtectedRoute>} />
      <Route path="/panchayat" element={<ProtectedRoute roles={["panchayat"]}><PanchayatDashboard /></ProtectedRoute>} />
      <Route path="/officer" element={<ProtectedRoute roles={["officer"]}><OfficerDashboard /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={["superadmin"]}><AdminDashboard /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
