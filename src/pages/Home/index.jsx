import { Link } from "react-router-dom";
import routes from "@/config/routes";

const cards = [
  {
    to: routes.chat,
    title: "Chatapp",
    text: "Nhắn tin với bạn bè, tạo nhóm, gửi ảnh và tệp theo thời gian thực.",
  },
  {
    to: routes.chatbot,
    title: "Chatbot",
    text: "Trò chuyện với trợ lý AI để hỏi đáp và làm việc cùng bạn.",
  },
];

export default function Home() {
  return (
    <div className="h-full overflow-y-auto">
      <section className="mx-auto max-w-4xl px-4 py-16">
        <h1 className="max-w-2xl text-4xl font-bold text-brand">
          Trò chuyện với bạn bè và với trợ lý AI
        </h1>
        <p className="mt-3 text-slate-600">Chọn một không gian để bắt đầu.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-brand"
            >
              <h2 className="text-lg font-bold">{c.title}</h2>
              <p className="mt-1 text-slate-600">{c.text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
