import { useEffect, useRef, useState } from "react";
import * as api from "@/services/chatbotService";
import { createPusher } from "@/services/pusher";

export default function useChatbot() {
  const [chats, setChats] = useState([]);
  const [activeId, setActiveId] = useState(null); // null là cuộc trò chuyện mới, chưa lưu
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState([]);
  const [error, setError] = useState("");
  const activeRef = useRef(null);
  const busyRef = useRef(false);
  const counter = useRef(0);

  const loadChats = () =>
    api
      .getChats()
      .then(setChats)
      .catch((err) => setError(err.message));

  useEffect(() => {
    loadChats();

    const me = JSON.parse(localStorage.getItem("user"));
    const pusher = createPusher();
    const channel = pusher.subscribe(`private-user-${me.id}`);

    channel.bind("bot:thinking", ({ chatId, text }) => {
      if (!busyRef.current || chatId !== activeRef.current) return;
      setThinking((prev) => [...prev, { id: counter.current++, text }]);
    });
    channel.bind("bot:done", ({ chatId }) => {
      if (chatId === activeRef.current) setThinking([]);
    });

    return () => pusher.disconnect();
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

  const send = async (content, files = []) => {
    setError("");
    setThinking([]);
    busyRef.current = true;
    setBusy(true);
    const temp = {
      id: `tmp-${Date.now()}`,
      role: "user",
      content,
      attachments: files.map((f) => ({ name: f.name, size: f.size })),
    };
    setMessages((prev) => [...prev, temp]);
    try {
      let id = activeRef.current;
      if (!id) {
        id = (await api.createChat()).id;
        activeRef.current = id;
        setActiveId(id);
      }
      const uploaded = files.length ? await api.uploadFiles(id, files) : [];
      const data = await api.sendMessage(
        id,
        content,
        uploaded.map((f) => f.id),
      );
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
      busyRef.current = false;
      setBusy(false);
      setThinking([]);
      loadChats();
    }
  };

  const togglePin = async (chat) => {
    setError("");
    try {
      await api.updateChat(chat.id, { pinned: !chat.pinned });
      await loadChats();
    } catch (err) {
      setError(err.message);
    }
  };

  const rename = async (id, title) => {
    setError("");
    try {
      await api.updateChat(id, { title });
      await loadChats();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    setError("");
    try {
      await api.deleteChat(id);
      if (activeRef.current === id) {
        activeRef.current = null;
        setActiveId(null);
        setMessages([]);
      }
      await loadChats();
    } catch (err) {
      setError(err.message);
    }
  };

  return {
    chats,
    activeId,
    messages,
    busy,
    thinking,
    error,
    select,
    send,
    togglePin,
    rename,
    remove,
  };
}
