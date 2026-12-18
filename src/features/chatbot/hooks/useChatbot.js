import { useEffect, useRef, useState } from "react";
import * as api from "@/services/chatbotService";

export default function useChatbot() {
  const [chats, setChats] = useState([]);
  const [activeId, setActiveId] = useState(null); // null là cuộc trò chuyện mới, chưa lưu
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const activeRef = useRef(null);

  const loadChats = () =>
    api
      .getChats()
      .then(setChats)
      .catch((err) => setError(err.message));

  useEffect(() => {
    loadChats();
  }, []);

  const select = async (id) => {
    if (busy) return;
    activeRef.current = id;
    setActiveId(id);
    setMessages([]);
    setError("");
    if (!id) return;
    try {
      const rows = await api.getMessages(id);
      if (activeRef.current === id) setMessages(rows);
    } catch (err) {
      setError(err.message);
    }
  };

  const send = async (content) => {
    setError("");
    setBusy(true);
    const temp = { id: `tmp-${Date.now()}`, role: "user", content };
    setMessages((prev) => [...prev, temp]);
    try {
      let id = activeRef.current;
      if (!id) {
        id = (await api.createChat()).id;
        activeRef.current = id;
        setActiveId(id);
      }
      const data = await api.sendMessage(id, content);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== temp.id),
        data.userMessage,
        data.assistantMessage,
      ]);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== temp.id));
      setError(err.message);
      throw err;
    } finally {
      setBusy(false);
      loadChats();
    }
  };

  return { chats, activeId, messages, busy, error, select, send };
}
