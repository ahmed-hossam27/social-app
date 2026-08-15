import { Link } from "react-router-dom";
import Avatar from "../ui/Avatar";

export default function ProfileSidebar({ user, postsCount }) {
  return (
    <aside className="hidden lg:block w-64 shrink-0">
      <div className="sticky top-24 space-y-4">
        <div className="rounded-2xl border border-thread-100 bg-white p-5 shadow-card animate-fade-up">
          <Avatar name={user?.name || user?.username || "أنا"} src={user?.photo || user?.profileImage} size="lg" ring />
          <p className="font-display font-semibold mt-3 truncate">{user?.name || user?.username || "مستخدم"}</p>
          <p className="text-xs text-ink/40 truncate">{user?.email}</p>

          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-thread-50">
            <div>
              <p className="font-display font-semibold text-sm">{postsCount ?? "—"}</p>
              <p className="text-[11px] text-ink/40">بوستات</p>
            </div>
            <div>
              <p className="font-display font-semibold text-sm">{user?.followersCount ?? "—"}</p>
              <p className="text-[11px] text-ink/40">متابعين</p>
            </div>
          </div>

          <Link
            to="/profile"
            className="mt-4 flex items-center justify-center gap-1.5 w-full text-xs font-medium text-thread-700 bg-thread-50 hover:bg-thread-100 rounded-xl py-2 transition-colors"
          >
            عرض البروفايل
          </Link>
        </div>

        <div className="rounded-2xl bg-thread-900 p-5 text-paper relative overflow-hidden animate-fade-up">
          <span className="absolute -left-4 -top-4 h-16 w-16 rounded-full bg-coral-500/20 blur-xl" />
          <p className="font-display font-semibold text-sm relative">ابقَ نشيطًا</p>
          <p className="text-xs text-paper/50 mt-1 relative leading-relaxed">
            البوستات المستمرة بتخلي صوتك أوضح في المجتمع.
          </p>
        </div>
      </div>
    </aside>
  );
}
