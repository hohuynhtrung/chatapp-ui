import { Routes, Route, Navigate } from "react-router-dom";
import routes from "@/config/routes";
import MainLayout from "@/layouts/MainLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Chat from "@/pages/Chat";
import Chatbot from "@/pages/Chatbot";
import Profile from "@/pages/Profile";

const guard = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={routes.home} element={<Home />} />
        <Route path={routes.chat} element={guard(<Chat />)} />
        <Route path={routes.chatbot} element={guard(<Chatbot />)} />
      </Route>
      <Route path={routes.login} element={<Login />} />
      <Route path={routes.profile} element={guard(<Profile />)} />
      <Route path="*" element={<Navigate to={routes.home} replace />} />
    </Routes>
  );
}
