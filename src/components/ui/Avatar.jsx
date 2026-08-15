const palette = [
  "bg-thread-600", "bg-coral-500", "bg-thread-400", "bg-coral-300", "bg-thread-800",
];

function hashName(name = "") {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return Math.abs(h);
}

export default function Avatar({ name = "مستخدم", src, size = "md", ring = false }) {
  const sizes = { sm: "h-8 w-8 text-xs", md: "h-11 w-11 text-sm", lg: "h-16 w-16 text-lg" };
  const initials = name
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const bg = palette[hashName(name) % palette.length];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover ${ring ? "ring-2 ring-white shadow-card" : ""}`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} ${bg} ${ring ? "ring-2 ring-white shadow-card" : ""} rounded-full flex items-center justify-center font-display font-semibold text-white shrink-0`}
    >
      {initials || "?"}
    </div>
  );
}
