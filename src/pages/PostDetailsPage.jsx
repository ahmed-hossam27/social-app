import { useCallback, useEffect, useState } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import * as postService from "../api/postService";
import * as commentService from "../api/commentService";
import { useAuth } from "../context/AuthContext";
import { getFeedCache } from "../utils/feedCache";
import {
  getId,
  getAuthor,
  isOwnedBy,
  isLikedByUser,
  getLikesCount,
} from "../utils/ids";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Spinner from "../components/ui/Spinner";
import ThreadLine from "../components/ui/ThreadLine";
import CommentForm from "../components/comments/CommentForm";
import CommentItem from "../components/comments/CommentItem";
import PostForm from "../components/posts/PostForm";

export default function PostDetailsPage() {
  const { postId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Prefer the post passed via navigation state (from a feed card). If the
  // page was opened directly (shared link / refresh), fall back to
  // whatever is still sitting in the feed cache before giving up — there's
  // no documented single-post GET endpoint, so this is our best chance at
  // showing something instead of a false "not found".
  const initialPost =
    location.state?.post ||
    getFeedCache()?.posts?.find((p) => getId(p) === postId) ||
    null;

  const [post, setPost] = useState(
    initialPost && {
      ...initialPost,
      liked: isLikedByUser(initialPost, user),
      likesCount: getLikesCount(initialPost),
    },
  );
  const [loadingPost, setLoadingPost] = useState(!initialPost);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [editingPost, setEditingPost] = useState(false);
  const [deletingPost, setDeletingPost] = useState(false);
  const [deletingComment, setDeletingComment] = useState(null);
  const [likesModalOpen, setLikesModalOpen] = useState(false);
  const [likers, setLikers] = useState([]);
  const [loadingLikers, setLoadingLikers] = useState(false);

  const openLikesModal = async () => {
    setLikesModalOpen(true);
    setLoadingLikers(true);
    try {
      const payload = await postService.getPostLikes(postId);
      const list =
        payload?.data?.likes || payload?.data || payload?.likes || [];
      setLikers(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err?.message || "معرفناش نجيب قائمة الإعجابات");
      setLikers([]);
    } finally {
      setLoadingLikers(false);
    }
  };

  const extractComments = (payload) =>
    payload?.data?.comments || payload?.data || payload?.comments || [];

  const normalizeComments = useCallback(
    (list) =>
      list.map((c) => ({
        ...c,
        liked: isLikedByUser(c, user),
        likesCount: getLikesCount(c),
      })),
    [user],
  );

  const loadComments = useCallback(async () => {
    setLoadingComments(true);
    try {
      const payload = await commentService.getComments(postId, {
        page: 1,
        limit: 50,
      });
      const list = extractComments(payload);
      setComments(normalizeComments(Array.isArray(list) ? list : []));
    } catch {
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  }, [postId, normalizeComments]);

  useEffect(() => {
    let alive = true;
    postService
      .getPost(postId)
      .then((payload) => {
        const fresh = payload?.data?.post || payload?.data || payload?.post;
        if (alive && fresh)
          setPost({
            ...fresh,
            liked: isLikedByUser(fresh, user),
            likesCount: getLikesCount(fresh),
          });
      })
      .catch(() => {
        // No single-post endpoint documented — silently keep whatever we
        // already have (passed via navigation state from the feed card).
      })
      .finally(() => alive && setLoadingPost(false));
    loadComments();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId, loadComments]);

  const handleLike = async () => {
    setPost((p) => ({
      ...p,
      liked: !p.liked,
      likesCount: (p.likesCount || 0) + (p.liked ? -1 : 1),
    }));
    try {
      await postService.toggleLike(postId);
    } catch (err) {
      toast.error(err?.message || "معرفناش نسجل الإعجاب");
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("اتنسخ لينك البوست");
    } catch {
      // Clipboard API can fail — sharing still proceeds below regardless.
    }
    try {
      await postService.sharePost(postId);
      setPost((p) => ({
        ...p,
        sharesCount: (p.sharesCount ?? p.shares?.length ?? 0) + 1,
      }));
    } catch (err) {
      // 409 just means this post was already shared by this user — not a
      // real failure, so stay quiet instead of showing an error toast.
      if (err?.status !== 409) {
        toast.error(err?.message || "معرفناش نسجل المشاركة");
      }
    }
  };

  const handleUpdatePost = async ({ body, image, removeImage }) => {
    const payload = await postService.updatePost(postId, {
      body,
      image,
      removeImage,
    });
    const updated = payload?.data?.post ||
      payload?.data || { ...post, body, image: removeImage ? "" : post.image };
    setPost((p) => ({ ...p, ...updated }));
    setEditingPost(false);
    toast.success("اتعدل البوست");
  };

  const handleDeletePost = async () => {
    try {
      await postService.deletePost(postId);
      toast.success("اتحذف البوست");
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(err?.message || "معرفناش نحذف البوست");
    }
  };

  const handleAddComment = async (content) => {
    const payload = await commentService.createComment(postId, { content });
    const created = payload?.data?.comment || payload?.data || payload?.comment;
    if (created)
      setComments((prev) => [
        { ...created, liked: false, likesCount: getLikesCount(created) },
        ...prev,
      ]);
    else loadComments();
  };

  const handleUpdateComment = async (comment, content) => {
    await commentService.updateComment(postId, getId(comment), { content });
    setComments((prev) =>
      prev.map((c) =>
        getId(c) === getId(comment) ? { ...c, content, text: content } : c,
      ),
    );
    toast.success("اتعدل التعليق");
  };

  const handleLikeComment = async (comment) => {
    setComments((prev) =>
      prev.map((c) =>
        getId(c) === getId(comment)
          ? {
              ...c,
              liked: !c.liked,
              likesCount: (c.likesCount || 0) + (c.liked ? -1 : 1),
            }
          : c,
      ),
    );
    try {
      await commentService.toggleCommentLike(postId, getId(comment));
    } catch (err) {
      setComments((prev) =>
        prev.map((c) =>
          getId(c) === getId(comment)
            ? {
                ...c,
                liked: comment.liked,
                likesCount: comment.likesCount || 0,
              }
            : c,
        ),
      );
      toast.error(err?.message || "معرفناش نسجل الإعجاب");
    }
  };

  const confirmDeleteComment = async () => {
    try {
      await commentService.deleteComment(postId, getId(deletingComment));
      setComments((prev) =>
        prev.filter((c) => getId(c) !== getId(deletingComment)),
      );
      toast.success("اتحذف التعليق");
    } catch (err) {
      toast.error(err?.message || "معرفناش نحذف التعليق");
    } finally {
      setDeletingComment(null);
    }
  };

  const author = getAuthor(post);
  const isPostOwner = isOwnedBy(post, user);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-ink/50 hover:text-ink mb-4"
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        رجوع
      </button>

      {loadingPost && !post ? (
        <div className="flex justify-center py-16">
          <Spinner size={28} />
        </div>
      ) : !post ? (
        <p className="text-center text-ink/50 py-16">البوست مش موجود.</p>
      ) : (
        <>
          <article className="rounded-2xl border border-thread-100 bg-white p-5 shadow-card animate-fade-up">
            {Boolean(post.isShare && post.sharedPost) && (
              <div className="flex items-center gap-1.5 text-xs text-ink/40 mb-3">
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
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm">
                    {author.name || author.username || "مستخدم"}
                  </p>
                  {isPostOwner && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingPost(true)}
                        className="text-xs text-ink/40 hover:text-thread-700 px-2 py-1 rounded-lg hover:bg-thread-50"
                      >
                        تعديل
                      </button>
                      <button
                        onClick={() => setDeletingPost(true)}
                        className="text-xs text-ink/40 hover:text-coral-600 px-2 py-1 rounded-lg hover:bg-coral-50"
                      >
                        حذف
                      </button>
                    </div>
                  )}
                </div>
                {(post.body || post.text || post.content) && (
                  <p className="text-sm text-ink/90 leading-relaxed whitespace-pre-line mt-2">
                    {post.body || post.text || post.content}
                  </p>
                )}
                {post.isShare && post.sharedPost ? (
                  <Link
                    to={`/posts/${post.sharedPost._id || post.sharedPost.id}`}
                    state={{ post: post.sharedPost }}
                    className="block mt-3 rounded-xl border border-thread-100 bg-paper/60 p-3.5 hover:bg-thread-50/60 transition-colors"
                  >
                    {(() => {
                      const original = post.sharedPost;
                      const originalAuthor = getAuthor(original);
                      return (
                        <>
                          <div className="flex items-center gap-2">
                            <Avatar
                              name={
                                originalAuthor.name ||
                                originalAuthor.username ||
                                "مستخدم"
                              }
                              src={originalAuthor.photo}
                              size="sm"
                            />
                            <p className="text-xs font-medium text-ink/80 truncate">
                              {originalAuthor.name ||
                                originalAuthor.username ||
                                "مستخدم"}
                            </p>
                          </div>
                          {(original.body ||
                            original.text ||
                            original.content) && (
                            <p className="text-sm text-ink/85 leading-relaxed whitespace-pre-line mt-2">
                              {original.body ||
                                original.text ||
                                original.content}
                            </p>
                          )}
                          {original.image && (
                            <img
                              src={original.image}
                              alt=""
                              className="mt-2.5 rounded-lg border border-thread-100 max-h-80 w-full object-cover"
                            />
                          )}
                        </>
                      );
                    })()}
                  </Link>
                ) : (
                  post.image && (
                    <img
                      src={post.image}
                      alt=""
                      className="mt-3 rounded-xl border border-thread-100 max-h-[28rem] w-full object-cover"
                    />
                  )
                )}
                <div className="mt-4 -mx-2.5 flex items-center">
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
                    إعجاب
                  </button>
                  {post.likesCount > 0 && (
                    <button
                      onClick={openLikesModal}
                      className="px-1.5 py-1.5 rounded-lg text-xs font-medium text-ink/40 hover:text-thread-700 hover:underline"
                    >
                      {post.likesCount} أعجبوا بده
                    </button>
                  )}
                  <button
                    onClick={handleShare}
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
                    {(post.sharesCount ?? post.shares?.length ?? 0) > 0
                      ? (post.sharesCount ?? post.shares?.length)
                      : "مشاركة"}
                  </button>
                </div>
              </div>
            </div>
          </article>

          <div className="mt-6">
            <CommentForm onSubmit={handleAddComment} />
          </div>

          <div className="mt-6">
            <p
              dir="ltr"
              className="font-mono text-[11px] text-thread-600/70 mb-1 text-right"
            >
              //{" "}
              {comments.length > 0 ? `${comments.length} تعليق` : "التعليقات"}
            </p>
            <h2 className="font-display font-semibold text-sm text-ink/70 mb-2">
              التعليقات
            </h2>

            {loadingComments ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : comments.length === 0 ? (
              <p className="text-sm text-ink/40 py-6 text-center">
                لسه مفيش تعليقات، كن أول واحد يعلّق.
              </p>
            ) : (
              <div className="flex">
                <div className="pt-3">
                  <ThreadLine />
                </div>
                <div className="flex-1 divide-y divide-thread-50 pr-2">
                  {comments.map((c) => (
                    <CommentItem
                      key={getId(c)}
                      comment={c}
                      isOwner={isOwnedBy(c, user) || isPostOwner}
                      onUpdate={handleUpdateComment}
                      onDelete={setDeletingComment}
                      onLike={handleLikeComment}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <Modal
        open={editingPost}
        onClose={() => setEditingPost(false)}
        title="تعديل البوست"
      >
        {post && (
          <PostForm
            initialBody={post.body || post.text}
            initialImage={post.image}
            submitLabel="حفظ التعديل"
            onCancel={() => setEditingPost(false)}
            onSubmit={handleUpdatePost}
          />
        )}
      </Modal>

      <Modal
        open={deletingPost}
        onClose={() => setDeletingPost(false)}
        title="تأكيد الحذف"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeletingPost(false)}
            >
              إلغاء
            </Button>
            <Button variant="coral" size="sm" onClick={handleDeletePost}>
              حذف نهائي
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink/60">
          مش هتقدر ترجّع البوست ده تاني بعد الحذف. متأكد؟
        </p>
      </Modal>

      <Modal
        open={Boolean(deletingComment)}
        onClose={() => setDeletingComment(null)}
        title="حذف التعليق"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeletingComment(null)}
            >
              إلغاء
            </Button>
            <Button variant="coral" size="sm" onClick={confirmDeleteComment}>
              حذف
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink/60">متأكد إنك عايز تحذف التعليق ده؟</p>
      </Modal>

      <Modal
        open={likesModalOpen}
        onClose={() => setLikesModalOpen(false)}
        title="أعجبوا بهذا المنشور"
      >
        {loadingLikers ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : likers.length === 0 ? (
          <p className="text-sm text-ink/40 py-4 text-center">
            مفيش حد عمل إعجاب لسه.
          </p>
        ) : (
          <div className="max-h-80 overflow-y-auto scrollbar-thin -mx-1 divide-y divide-thread-50">
            {likers.map((liker) => {
              const person =
                typeof liker === "object" && liker !== null
                  ? liker
                  : { _id: liker };
              return (
                <div
                  key={getId(person)}
                  className="flex items-center gap-3 px-1 py-2.5"
                >
                  <Avatar
                    name={person.name || person.username || "مستخدم"}
                    src={person.photo}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink/85 truncate">
                      {person.name || person.username || "مستخدم"}
                    </p>
                    {person.username && (
                      <p className="text-xs text-ink/35 font-mono truncate">
                        @{person.username}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
