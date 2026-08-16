import { useEffect, useRef, useState } from "react";

const EMOJIS = [
  "😀",
  "😂",
  "🥲",
  "😍",
  "😘",
  "😎",
  "🤔",
  "😅",
  "😭",
  "😡",
  "🥳",
  "😴",
  "🤩",
  "😇",
  "🙃",
  "🫡",
  "🥹",
  "😜",
  "🤯",
  "😱",
  "👍",
  "👎",
  "🙏",
  "👏",
  "🤝",
  "💪",
  "✌️",
  "🤞",
  "👋",
  "🙌",
  "❤️",
  "🧡",
  "💛",
  "💚",
  "💙",
  "💜",
  "🖤",
  "🤍",
  "💔",
  "💯",
  "🔥",
  "✨",
  "🎉",
  "🎊",
  "🚀",
  "⭐",
  "💡",
  "📌",
  "✅",
  "❌",
  "☕",
  "🍕",
  "🎮",
  "📚",
  "💻",
  "🎯",
  "🏆",
  "🌙",
  "☀️",
  "🌧️",
];

export default function EmojiPicker({ onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 text-xs font-medium text-thread-700 hover:text-thread-800 cursor-pointer px-2.5 py-1.5 rounded-lg hover:bg-thread-50"
      >
        <span className="text-base leading-none">🙂</span>
      </button>

      {open && (
        <div className="absolute z-20 bottom-full mb-2 right-0 w-64 rounded-xl bg-white border border-thread-100 shadow-pop p-2.5 animate-pop-in origin-bottom-right">
          <div className="grid grid-cols-8 gap-0.5 max-h-40 overflow-y-auto scrollbar-thin">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onSelect(emoji);
                  setOpen(false);
                }}
                className="h-8 w-8 flex items-center justify-center text-lg rounded-lg hover:bg-thread-50 transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
