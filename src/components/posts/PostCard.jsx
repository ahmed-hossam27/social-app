import { Link } from "react-router-dom";
import { useState } from "react";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import { getAuthor } from "../../utils/ids";

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "الان";
  if (diff < 3600) return `من ${Math.floor(diff / 60)} د`;
  if (diff < 86400) return `من ${Math.floor(diff / 3600)} س`;
  return `من ${Math.floor(diff / 86400)} يوم`;
}

// The repost/quoted card shown when a post is a share of another post
// (post.isShare === true, with the original tucked under post.sharedPost).
function SharedPostPreview({ original }) {
  const originalAuthor = getAuthor(original);
  const originalId = original._id || original.id;
  return (
    <Link
      to={`/posts/${originalId}`}
      state={{ post: original }}
      onClick={(e) => e.stopPropagation()}
      className="block mt-3 rounded-xl border border-thread-100 bg-paper/60 p-3.5 hover:bg-thread-50/60 transition-colors"
    >
      <div className="flex items-center gap-2">
        <Avatar
          name={originalAuthor.name || originalAuthor.username || "مستخدم"}
          src={originalAuthor.photo}
          size="sm"
        />
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink/80 truncate">
            {originalAuthor.name || originalAuthor.username || "مستخدم"}
          </p>
          <p className="text-[11px] text-ink/35 font-mono">
            {timeAgo(original.createdAt)}
          </p>
        </div>
      </div>
      {(original.body || original.text || original.content) && (
        <p className="text-sm text-ink/85 leading-relaxed whitespace-pre-line mt-2">
          {original.body || original.text || original.content}
        </p>
      )}
      {original.image && (
        <img
          src={original.image}
          alt=""
          loading="lazy"
          className="mt-2.5 rounded-lg border border-thread-100 max-h-72 w-full object-cover"
        />
      )}
    </Link>
  );
}

export default function PostCard({
  post,
  isOwner,
  onLike,
  onBookmark,
  onShare,
  onEdit,
  onDelete,
}) {
  const [liking, setLiking] = useState(false);
  const author = getAuthor(post);
  const commentCount = post.commentsCount ?? post.comments?.length ?? 0;
  const likeCount = post.likesCount ?? post.likes?.length ?? 0;
  const shareCount = post.sharesCount ?? post.shares?.length ?? 0;
  const isRepost = Boolean(post.isShare && post.sharedPost);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setLiking(true);
    try {
      await onLike?.(post);
    } finally {
      setLiking(false);
    }
  };

  return (
    <article className="rounded-2xl border border-thread-100 bg-white p-5 shadow-card hover:shadow-pop transition-shadow duration-200 animate-fade-up">
      {isRepost && (
        <div className="flex items-center gap-1.5 text-xs text-ink/40 mb-3 -mt-1">
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M17 1l4 4-4 4" />
            <path d="M3 11V9a4 4 0 014-4h14" />
            <path d="M7 23l-4-4 4-4" />
            <path d="M21 13v2a4 4 0 01-4 4H3" />
          </svg>
          شارك منشورًا
        </div>
      )}
      <div className="flex items-start gap-3.5">
        <Avatar
          name={author.name || author.username || "مستخدم"}
          src={author.photo}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-medium text-sm text-ink truncate">
                {author.name || author.username || "مستخدم"}
              </p>
              <p className="text-xs text-ink/40 font-mono">
                {timeAgo(post.createdAt)}
              </p>
            </div>
            {isOwner && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onEdit?.(post);
                  }}
                  className="text-xs text-ink/40 hover:text-thread-700 px-2 py-1 rounded-lg hover:bg-thread-50"
                >
                  تعديل
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDelete?.(post);
                  }}
                  className="text-xs text-ink/40 hover:text-coral-600 px-2 py-1 rounded-lg hover:bg-coral-50"
                >
                  حذف
                </button>
              </div>
            )}
          </div>

          <Link
            to={`/posts/${post._id || post.id}`}
            state={{ post }}
            className="block mt-2"
          >
            {(post.body || post.text || post.content) && (
              <p className="text-sm text-ink/90 leading-relaxed whitespace-pre-line text-balance">
                {post.body || post.text || post.content}
              </p>
            )}
            {!isRepost && post.image && (
              <img
                src={post.image}
                alt=""
                loading="lazy"
                className="mt-3 rounded-xl border border-thread-100 max-h-96 w-full object-cover"
              />
            )}
          </Link>

          {isRepost && <SharedPostPreview original={post.sharedPost} />}

          <div className="mt-4 flex items-center gap-1 -mx-2">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors
                ${post.liked ? "text-coral-600" : "text-ink/45 hover:text-coral-600 hover:bg-coral-50"}`}
            >
              <svg
                className={`h-4 w-4 ${post.liked ? "animate-heart-pop" : ""}`}
                viewBox="0 0 24 24"
                fill={post.liked ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 21s-7.5-4.6-10-9.3C.4 8 2 4.5 5.6 4c2-.3 3.8.7 6.4 3 2.6-2.3 4.4-3.3 6.4-3 3.6.5 5.2 4 3.6 7.7C19.5 16.4 12 21 12 21z" />
              </svg>
              {likeCount > 0 && likeCount}
            </button>
            <Link
              to={`/posts/${post._id || post.id}`}
              state={{ post }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink/45 hover:text-thread-700 hover:bg-thread-50 transition-colors"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
              </svg>
              {commentCount > 0 && commentCount}
            </Link>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onShare?.(post);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink/45 hover:text-thread-700 hover:bg-thread-50 transition-colors"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="18" cy="5" r="2.5" />
                <circle cx="6" cy="12" r="2.5" />
                <circle cx="18" cy="19" r="2.5" />
                <path d="M8.2 10.7L15.8 6.3M8.2 13.3l7.6 4.4" />
              </svg>
              {shareCount > 0 && shareCount}
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onBookmark?.(post);
              }}
              className={`mr-auto flex items-center px-2.5 py-1.5 rounded-lg transition-colors
                ${post.bookmarked ? "text-thread-700" : "text-ink/45 hover:text-thread-700 hover:bg-thread-50"}`}
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill={post.bookmarked ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M19 21l-7-4-7 4V5a2 2 0 012-2h10a2 2 0 012 2v16z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
