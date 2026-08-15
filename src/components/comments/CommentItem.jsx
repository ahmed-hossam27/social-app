import { useState } from "react";
import Avatar from "../ui/Avatar";
import CommentForm from "./CommentForm";
import { getAuthor } from "../../utils/ids";

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "الان";
  if (diff < 3600) return `${Math.floor(diff / 60)} د`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} س`;
  return `${Math.floor(diff / 86400)} يوم`;
}

export default function CommentItem({
  comment,
  isOwner,
  onUpdate,
  onDelete,
  onLike,
}) {
  const [editing, setEditing] = useState(false);
  const author = getAuthor(comment);

  if (editing) {
    return (
      <div className="py-2">
        <CommentForm
          initialValue={comment.content || comment.text}
          submitLabel="حفظ"
          compact
          onCancel={() => setEditing(false)}
          onSubmit={async (val) => {
            await onUpdate(comment, val);
            setEditing(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5 py-2.5 group animate-fade-up">
      <Avatar
        name={author.name || author.username || "مستخدم"}
        src={author.photo}
        size="sm"
      />
      <div className="flex-1 min-w-0">
        <div className="rounded-2xl bg-thread-50/70 px-3.5 py-2 inline-block max-w-full">
          <p className="text-xs font-medium text-ink/80">
            {author.name || author.username || "مستخدم"}
          </p>
          <p className="text-sm text-ink/90 whitespace-pre-line break-words">
            {comment.content || comment.text}
          </p>
        </div>
        <div className="flex items-center gap-3 mt-1 px-1">
          <span className="text-[11px] text-ink/35 font-mono">
            {timeAgo(comment.createdAt)}
          </span>
          <button
            onClick={() => onLike(comment)}
            className={`text-[11px] font-medium ${comment.liked ? "text-coral-600" : "text-ink/40 hover:text-coral-600"}`}
          >
            إعجاب {comment.likesCount ? `· ${comment.likesCount}` : ""}
          </button>
          {isOwner && (
            <>
              <button
                onClick={() => setEditing(true)}
                className="text-[11px] text-ink/40 hover:text-thread-700"
              >
                تعديل
              </button>
              <button
                onClick={() => onDelete(comment)}
                className="text-[11px] text-ink/40 hover:text-coral-600"
              >
                حذف
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
