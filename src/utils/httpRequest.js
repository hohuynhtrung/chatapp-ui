import routes from "@/config/routes";
import { refreshAccessToken } from "@/utils/tokenManager";

const API = import.meta.env.VITE_API_URL;
const NO_REFRESH = ["/auth/login", "/auth/register"];

export default async function httpRequest(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;

  const send = () => {
    const token = localStorage.getItem("token");
    return fetch(`${API}${path}`, {
      method,
      credentials: "include",
      headers: {
        ...(body && !isForm && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && (isForm ? body : JSON.stringify(body)),
    });
  };

  let res = await send();
  if (res.status === 401 && !NO_REFRESH.includes(path)) {
    if (await refreshAccessToken()) res = await send();
    else window.location.assign(routes.login);
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(json.message || "Có lỗi xảy ra"), {
      status: res.status,
    });
  }
  return json.data;
}
