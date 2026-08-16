import { useRef, useState } from "react";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";
import EmojiPicker from "../ui/EmojiPicker";
import { useAuth } from "../../context/AuthContext";
import { compressImage } from "../../utils/compressImage";

export default function PostForm({
  initialBody = "",
  initialImage = "",
  onSubmit,
  submitLabel = "نشر",
  onCancel,
}) {
  const { user } = useAuth();
  const [body, setBody] = useState(initialBody);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(initialImage || "");
  const [removeImage, setRemoveImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const submittingRef = useRef(false);
  const textareaRef = useRef(null);

  const insertEmoji = (emoji) => {
    const el = textareaRef.current;
    if (!el) {
      setBody((b) => b + emoji);
      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const next = body.slice(0, start) + emoji + body.slice(end);
    setBody(next);
    // Put the cursor right after the inserted emoji once React re-renders.
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + emoji.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Show the original instantly so picking a photo still feels snappy,
    // then swap in the compressed version once it's ready.
    setPreview(URL.createObjectURL(file));
    setRemoveImage(false);
    setCompressing(true);
    try {
      const compressed = await compressImage(file);
      setImage(compressed);
    } finally {
      setCompressing(false);
    }
  };

  const handleClearImage = () => {
    setImage(null);
    setPreview("");
    setRemoveImage(true);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // React state (`loading`) doesn't update until the next render, so a
    // fast double-click or double form-submit event can slip through
    // before the button visually disables. This ref blocks it immediately.
    if (submittingRef.current) return;
    if (!body.trim() && !image && !preview) {
      setError("اكتب حاجة أو ضيف صورة الأول");
      return;
    }
    submittingRef.current = true;
    setError("");
    setLoading(true);
    try {
      await onSubmit({ body: body.trim(), image, removeImage });
      if (!initialBody) {
        setBody("");
        handleClearImage();
      }
    } catch (err) {
      setError(err?.message || "حصل خطأ، حاول تاني");
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-thread-100 bg-white p-4 shadow-card"
    >
      <div className="flex gap-3">
        <Avatar
          name={user?.name || user?.username || "أنا"}
          src={user?.photo || user?.profileImage}
        />
        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="إيه اللي في بالك دلوقتي؟"
            rows={3}
            className="w-full resize-none bg-transparent text-sm placeholder:text-ink/35 outline-none leading-relaxed"
          />
          {preview && (
            <div className="relative mt-2 inline-block">
              <img
                src={preview}
                alt=""
                className={`max-h-56 rounded-xl border border-thread-100 transition-opacity ${compressing ? "opacity-50" : ""}`}
              />
              {compressing && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <svg
                    className="animate-spin h-5 w-5 text-thread-600"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-90"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                    />
                  </svg>
                </span>
              )}
              <button
                type="button"
                onClick={handleClearImage}
                className="absolute -top-2 -left-2 h-6 w-6 rounded-full bg-ink text-white text-xs flex items-center justify-center shadow-card"
              >
                ×
              </button>
            </div>
          )}
          {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-thread-50 pt-3">
        <div className="flex items-center gap-1">
          <label className="flex items-center gap-1.5 text-xs font-medium text-thread-700 hover:text-thread-800 cursor-pointer px-2.5 py-1.5 rounded-lg hover:bg-thread-50">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="9" cy="9" r="1.5" />
              <path d="M21 15l-5-5-9 9" />
            </svg>
            صورة
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </label>
          <EmojiPicker onSelect={insertEmoji} />
        </div>
        <div className="flex items-center gap-2">
          {onCancel && (
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              إلغاء
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            loading={loading}
            disabled={compressing}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
