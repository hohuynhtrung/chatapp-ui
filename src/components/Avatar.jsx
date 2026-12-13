export default function Avatar({ name, online }) {
  const initials = name
    .split(" ")
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">
      {initials}
      {online && (
        <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-green-500" />
      )}
    </span>
  );
}
