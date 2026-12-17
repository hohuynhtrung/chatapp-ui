const API = import.meta.env.VITE_API_URL;
let pending = null;

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// Trả về access token mới, hoặc null nếu phiên đã hết hạn.
// Dùng một request chung cho cả tab, và khóa giữa các tab để không làm mới trùng.
export function refreshAccessToken() {
  if (pending) return pending;
  const old = localStorage.getItem("token");

  pending = navigator.locks
    .request("refresh-token", async () => {
      const current = localStorage.getItem("token");
      if (current && current !== old) return current; // tab khác đã làm mới xong

      const res = await fetch(`${API}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (res.status === 401) {
        clearSession();
        return null;
      }
      if (!res.ok) throw new Error("Không làm mới được phiên đăng nhập");

      const { data } = await res.json();
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      return data.token;
    })
    .finally(() => {
      pending = null;
    });

  return pending;
}
