import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import * as authService from "../api/authService";
import { clearFeedCache } from "../utils/feedCache";
import Avatar from "../components/ui/Avatar";
import Spinner from "../components/ui/Spinner";
import { Link } from "react-router-dom";

export default function ProfilePage() {
  const { user, setUser, refreshProfile } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(!user);
  const fileRef = useRef(null);
  const processingRef = useRef(false);

  useEffect(() => {
    if (!user) {
      refreshProfile().finally(() => setLoading(false));
    }
  }, [user, refreshProfile]);

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    // Reset immediately so the same change event can never be processed
    // twice, and so picking the same file again still fires onChange.
    e.target.value = "";
    if (!file || processingRef.current) return;
    processingRef.current = true;
    setUploading(true);
    try {
      const payload = await authService.uploadPhoto(file);
      const updated = payload?.data?.user || payload?.data;
      setUser((u) => ({
        ...u,
        ...(updated || {}),
        photo: updated?.photo || URL.createObjectURL(file),
      }));
      toast.success("اتحدثت صورة البروفايل");

      // The API creates the "updated profile picture" post on its own when
      // the photo changes — we just refresh the cached feed so it shows up
      // next time Home loads, instead of creating a second, duplicate post.
      clearFeedCache();
    } catch (err) {
      toast.error(err?.message || "معرفناش نرفع الصورة");
    } finally {
      setUploading(false);
      processingRef.current = false;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size={28} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-2xl border border-thread-100 bg-white p-8 shadow-card animate-fade-up">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <Avatar
              name={user?.name || user?.username || "مستخدم"}
              src={user?.photo || user?.profileImage}
              size="lg"
              ring
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1 -left-1 h-7 w-7 rounded-full bg-thread-900 text-paper flex items-center justify-center shadow-card hover:bg-thread-800"
              title="تغيير الصورة"
            >
              {uploading ? (
                <Spinner size={14} className="text-paper" />
              ) : (
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="9" cy="9" r="1.5" />
                  <path d="M21 15l-5-5-9 9" />
                </svg>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              className="hidden"
            />
          </div>
          <h1 className="font-display text-xl font-semibold mt-4">
            {user?.name || user?.username || "مستخدم"}
          </h1>
          <p className="text-sm text-ink/45 mt-0.5">{user?.email}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-8">
          <div className="rounded-xl bg-thread-50/60 p-4 text-center">
            <p className="font-display text-lg font-semibold">
              {user?.postsCount ?? "—"}
            </p>
            <p className="text-xs text-ink/45 mt-0.5">بوستات</p>
          </div>
          <div className="rounded-xl bg-thread-50/60 p-4 text-center">
            <p className="font-display text-lg font-semibold">
              {user?.followersCount ?? "—"}
            </p>
            <p className="text-xs text-ink/45 mt-0.5">متابعين</p>
          </div>
        </div>

        <Link
          to="/change-password"
          className="mt-8 flex items-center justify-between rounded-xl border border-thread-100 px-4 py-3 text-sm hover:bg-thread-50 transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <svg
              className="h-4 w-4 text-thread-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="3" y="11" width="18" height="10" rx="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
            تغيير كلمة السر
          </span>
          <svg
            className="h-4 w-4 text-ink/30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
