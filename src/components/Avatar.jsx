import { assetUrl } from "@/utils/assetUrl";

export default function Avatar({ name, src, online, size = "size-10" }) {
  const initials = name
    .split(" ")
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={`relative grid ${size} shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand`}
    >
      {src ? (
        <img
          src={assetUrl(src)}
          alt=""
          className="size-full rounded-full object-cover"
        />
      ) : (
        initials
      )}
      {online && (
        <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-green-500" />
      )}
    </span>
  );
}
