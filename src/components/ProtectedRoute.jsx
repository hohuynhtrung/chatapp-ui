import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import routes from "@/config/routes";
import { getMe, logout } from "@/services/authService";

export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getMe()
      .then((user) => {
        localStorage.setItem("user", JSON.stringify(user));
        setStatus("ok");
      })
      .catch((err) => {
        if (err.status === 401) logout();
        setStatus(err.status === 401 ? "guest" : "error");
      });
  }, []);

  if (status === "guest") return <Navigate to={routes.login} replace />;
  if (status === "loading") return <p className="p-4">Đang tải...</p>;
  if (status === "error")
    return (
      <p className="p-4">Không kết nối được máy chủ. Hãy tải lại trang.</p>
    );
  return children;
}
