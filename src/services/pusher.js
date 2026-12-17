import Pusher from "pusher-js";
import httpRequest from "@/utils/httpRequest";

export const createPusher = () =>
  new Pusher(import.meta.env.VITE_SOKETI_KEY, {
    cluster: "mt1", // thư viện yêu cầu, Soketi không dùng
    wsHost: import.meta.env.VITE_SOKETI_HOST,
    wsPort: Number(import.meta.env.VITE_SOKETI_PORT),
    forceTLS: false,
    enabledTransports: ["ws", "wss"],
    channelAuthorization: {
      customHandler: ({ socketId, channelName }, callback) => {
        httpRequest("/pusher/auth", {
          method: "POST",
          body: { socket_id: socketId, channel_name: channelName },
        })
          .then((auth) => callback(null, auth))
          .catch((err) => callback(err, null));
      },
    },
  });
