import { useRef, useState } from "react";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";
import EmojiPicker from "../ui/EmojiPicker";
import { useAuth } from "../../context/AuthContext";

export default function CommentForm({
  onSubmit,
  autoFocus = false,
  initialValue = "",
  submitLabel = "تعليق",
  compact = false,
  onCancel,
}) {
  const { user } = useAuth();
  const [value, setValue] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  const insertEmoji = (emoji) => {
    const el = inputRef.current;
    if (!el) {
      setValue((v) => v + emoji);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + emoji + value.slice(end);
    setValue(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + emoji.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    setLoading(true);
    try {
      await onSubmit(value.trim());
      if (!initialValue) setValue("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-2.5">
      {!compact && (
        <Avatar
          name={user?.name || user?.username || "أنا"}
          src={user?.photo}
          size="sm"
        />
      )}
      <div className="flex-1 flex items-center gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            autoFocus={autoFocus}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="اكتب تعليق..."
            className="w-full rounded-full border border-thread-100 bg-thread-50/50 pr-4 pl-9 py-2 text-sm outline-none focus:border-thread-400 focus:bg-white transition-colors"
          />
          <div className="absolute left-1 top-1/2 -translate-y-1/2">
            <EmojiPicker onSelect={insertEmoji} />
          </div>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs text-ink/40 hover:text-ink/70 px-2"
          >
            إلغاء
          </button>
        )}
        <Button
          type="submit"
          size="sm"
          loading={loading}
          disabled={!value.trim()}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
