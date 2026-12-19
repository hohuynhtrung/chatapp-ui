import { useState } from "react";

export default function useTheme() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // trình duyệt chặn lưu trữ thì chỉ áp dụng cho lần xem này
    }
    setDark(next);
  };

  return { dark, toggle };
}
