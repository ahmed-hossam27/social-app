import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";
import * as postService from "../api/postService";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/posts/PostCard";
import PostForm from "../components/posts/PostForm";
import PostSkeleton from "../components/posts/PostSkeleton";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import ProfileSidebar from "../components/layout/ProfileSidebar";
import { getFeedCache, setFeedCache } from "../utils/feedCache";
import {
  getId,
  isOwnedBy,
  isLikedByUser,
  getLikesCount,
  getAuthor,
} from "../utils/ids";

export default function HomePage() {
  const { user } = useAuth();
  const cached = getFeedCache();
  const [posts, setPosts] = useState(cached?.posts || []);
  const [page, setPage] = useState(cached?.page || 1);
  const [hasMore, setHasMore] = useState(cached ? cached.hasMore : true);
  const [loading, setLoading] = useState(!cached);
  const [loadingMore, setLoadingMore] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [deletingPost, setDeletingPost] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const sentinelRef = useRef(null);
  const restoredScroll = useRef(false);

  const extractList = (payload) =>
    payload?.data?.posts || payload?.data || payload?.posts || [];

  // The API returns `likes` as an array of user ids, not a ready-made
  // `liked`/`likesCount` pair — derive both once here so the rest of the
  // page can just read post.liked / post.likesCount.
  const normalizePosts = useCallback(
    (list) =>
      list.map((p) => ({
        ...p,
        liked: isLikedByUser(p, user),
        likesCount: getLikesCount(p),
      })),
    [user],
  );

  const loadPage = useCallback(
    async (pageNum) => {
      const payload = await postService.getFeed({
        only: "all",
        page: pageNum,
        limit: 8,
      });
      const list = extractList(payload);
      return normalizePosts(Array.isArray(list) ? list : []);
    },
    [normalizePosts],
  );

  // Fetch page 1 only if we don't already have a cached feed from a
  // previous visit (e.g. coming back from a post's details page).
  useEffect(() => {
    if (cached) return;
    let alive = true;
    setLoading(true);
    loadPage(1)
      .then((list) => {
        if (!alive) return;
        setPosts(list);
        setHasMore(list.length > 0);
      })
      .catch(() => alive && setHasMore(false))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the cache in sync so a visit to /posts/:id and back restores
  // exactly what was on screen, instead of refetching from page 1.
  useEffect(() => {
    setFeedCache({
      posts,
      page,
      hasMore,
      scrollY: getFeedCache()?.scrollY || 0,
    });
  }, [posts, page, hasMore]);

  // Restore scroll position once the cached posts have painted.
  useLayoutEffect(() => {
    if (restoredScroll.current) return;
    if (cached?.scrollY) {
      window.scrollTo(0, cached.scrollY);
    }
    restoredScroll.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Remember scroll position continuously so it's fresh whenever the user
  // navigates away (clicking into a post, etc).
  useEffect(() => {
    const onScroll = () => {
      const current = getFeedCache();
      setFeedCache({
        ...(current || { posts, page, hasMore }),
        scrollY: window.scrollY,
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hasMore || loading) return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setLoadingMore((already) => {
            if (already) return already;
            const next = page + 1;
            loadPage(next)
              .then((list) => {
                setPosts((prev) => {
                  const existingIds = new Set(prev.map(getId));
                  // New posts published by other users while we're
                  // scrolling shift page-based pagination, which can
                  // re-surface a post we already have — drop repeats
                  // instead of rendering duplicate React keys.
                  const uniqueNew = list.filter(
                    (p) => !existingIds.has(getId(p)),
                  );
                  return [...prev, ...uniqueNew];
                });
                setHasMore(list.length > 0);
                setPage(next);
              })
              .finally(() => setLoadingMore(false));
            return true;
          });
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, page, loadPage]);

  const handleCreate = async ({ body, image }) => {
    const payload = await postService.createPost({ body, image });
    const created = payload?.data?.post || payload?.data || payload?.post;
    if (created) {
      // The create-post response often only includes the author's id, not
      // their full profile — but we already know it's the current user, so
      // stitch that in to avoid a flash of "مستخدم" until the next refetch.
      const withAuthor = {
        ...created,
        postCreator: getAuthor(created)?.name ? getAuthor(created) : user,
        liked: false,
        likesCount: getLikesCount(created),
      };
      setPosts((prev) => [withAuthor, ...prev]);
    }
    toast.success("اتنشر البوست بنجاح");
  };

  const handleLike = async (post) => {
    setPosts((prev) =>
      prev.map((p) =>
        getId(p) === getId(post)
          ? {
              ...p,
              liked: !p.liked,
              likesCount: (p.likesCount || 0) + (p.liked ? -1 : 1),
            }
          : p,
      ),
    );
    try {
      await postService.toggleLike(getId(post));
    } catch (err) {
      setPosts((prev) =>
        prev.map((p) =>
          getId(p) === getId(post)
            ? { ...p, liked: post.liked, likesCount: post.likesCount || 0 }
            : p,
        ),
      );
      toast.error(err?.message || "معرفناش نسجل الإعجاب");
    }
  };

  const handleBookmark = async (post) => {
    setPosts((prev) =>
      prev.map((p) =>
        getId(p) === getId(post) ? { ...p, bookmarked: !p.bookmarked } : p,
      ),
    );
    try {
      await postService.toggleBookmark(getId(post));
    } catch (err) {
      setPosts((prev) =>
        prev.map((p) =>
          getId(p) === getId(post) ? { ...p, bookmarked: post.bookmarked } : p,
        ),
      );
      toast.error(err?.message || "معرفناش نحفظ البوست");
    }
  };

  const handleShare = async (post) => {
    const id = getId(post);
    const url = `${window.location.origin}/posts/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("اتنسخ لينك البوست");
    } catch {
      // Clipboard API can fail (permissions/non-HTTPS) — sharing itself
      // still proceeds below regardless.
    }
    try {
      await postService.sharePost(id);
      setPosts((prev) =>
        prev.map((p) =>
          getId(p) === id
            ? {
                ...p,
                sharesCount: (p.sharesCount ?? p.shares?.length ?? 0) + 1,
              }
            : p,
        ),
      );
    } catch (err) {
      // 409 just means this post was already shared by this user — not a
      // real failure, so stay quiet instead of showing an error toast.
      if (err?.status !== 409) {
        toast.error(err?.message || "معرفناش نسجل المشاركة");
      }
    }
  };

  const handleUpdate = async ({ body, image, removeImage }) => {
    const id = getId(editingPost);
    const payload = await postService.updatePost(id, {
      body,
      image,
      removeImage,
    });
    const updated = payload?.data?.post ||
      payload?.data || {
        ...editingPost,
        body,
        image: removeImage ? "" : editingPost.image,
      };
    setPosts((prev) =>
      prev.map((p) => (getId(p) === id ? { ...p, ...updated } : p)),
    );
    setEditingPost(null);
    toast.success("اتعدل البوست");
  };

  const confirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await postService.deletePost(getId(deletingPost));
      setPosts((prev) => prev.filter((p) => getId(p) !== getId(deletingPost)));
      toast.success("اتحذف البوست");
      setDeletingPost(null);
    } catch (err) {
      toast.error(err?.message || "معرفناش نحذف البوست");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 flex gap-6 items-start">
      <ProfileSidebar
        user={user}
        postsCount={posts.filter((p) => isOwnedBy(p, user)).length}
      />

      <div className="flex-1 min-w-0 max-w-2xl mx-auto lg:mx-0 space-y-4">
        <div className="mb-1">
          <h1 className="font-display text-xl font-semibold">
            أهلاً، {(user?.name || user?.username || "").split(" ")[0] || "بيك"}{" "}
            👋
          </h1>
          <p className="text-sm text-ink/40 mt-0.5">
            إيه اللي هتشاركه مع مجتمعك النهاردة؟
          </p>
        </div>

        <PostForm onSubmit={handleCreate} />

        {loading && (
          <div className="space-y-4">
            <PostSkeleton />
            <PostSkeleton />
          </div>
        )}

        {!loading && posts.length === 0 && (
          <EmptyState
            icon={
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <circle cx="12" cy="8" r="3" />
                <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
              </svg>
            }
            title="لسه مفيش بوستات"
            description="كن أول واحد يشارك حاجة مع المجتمع"
          />
        )}

        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={getId(post)}
              post={post}
              isOwner={isOwnedBy(post, user)}
              onLike={handleLike}
              onBookmark={handleBookmark}
              onShare={handleShare}
              onEdit={setEditingPost}
              onDelete={setDeletingPost}
            />
          ))}
        </div>

        {loadingMore && (
          <div className="flex justify-center py-4">
            <PostSkeleton />
          </div>
        )}
        <div ref={sentinelRef} className="h-1" />
      </div>

      <Modal
        open={Boolean(editingPost)}
        onClose={() => setEditingPost(null)}
        title="تعديل البوست"
      >
        {editingPost && (
          <PostForm
            initialBody={editingPost.body || editingPost.text}
            initialImage={editingPost.image}
            submitLabel="حفظ التعديل"
            onCancel={() => setEditingPost(null)}
            onSubmit={handleUpdate}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(deletingPost)}
        onClose={() => setDeletingPost(null)}
        title="تأكيد الحذف"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeletingPost(null)}
            >
              إلغاء
            </Button>
            <Button
              variant="coral"
              size="sm"
              loading={deleteLoading}
              onClick={confirmDelete}
            >
              حذف نهائي
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink/60">
          مش هتقدر ترجّع البوست ده تاني بعد الحذف. متأكد؟
        </p>
      </Modal>
    </div>
  );
}
