import { Routes, Route, Navigate } from "react-router-dom";
import routes from "@/config/routes";
import ProtectedRoute from "@/components/ProtectedRoute";
import Login from "@/pages/Login";
import Chat from "@/pages/Chat";
import Profile from "@/pages/Profile";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path={routes.login} element={<Login />} />
      <Route
        path={routes.chat}
        element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        }
      />
      <Route
        path={routes.profile}
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={routes.chat} replace />} />
    </Routes>
  );
}
