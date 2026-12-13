import Pusher from "pusher-js";

export const createPusher = () =>
  new Pusher(import.meta.env.VITE_SOKETI_KEY, {
    cluster: "mt1", // thư viện yêu cầu, Soketi không dùng
    wsHost: import.meta.env.VITE_SOKETI_HOST,
    wsPort: Number(import.meta.env.VITE_SOKETI_PORT),
    forceTLS: false,
    enabledTransports: ["ws", "wss"],
    channelAuthorization: {
      endpoint: `${import.meta.env.VITE_API_URL}/pusher/auth`,
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    },
  });
