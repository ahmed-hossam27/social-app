import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../ui/Avatar";
import PulseMark from "../ui/PulseMark";

const linkBase =
  "px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-thread-100 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2 group">
          <PulseMark size={34} className="transition-transform group-hover:scale-105" />
          <span className="font-display font-semibold text-lg tracking-tight">Pulse</span>
        </NavLink>

        <nav className="flex items-center gap-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${linkBase} ${isActive ? "bg-thread-900 text-paper" : "text-ink/60 hover:bg-thread-50"}`
            }
          >
            الرئيسية
          </NavLink>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-thread-50 transition-colors"
            >
              <Avatar name={user?.name || user?.username || "أنا"} src={user?.photo || user?.profileImage} size="sm" />
              <svg className={`h-3.5 w-3.5 text-ink/40 transition-transform ${menuOpen ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {menuOpen && (
              <div className="absolute left-0 mt-2 w-48 rounded-xl bg-white border border-thread-100 shadow-pop py-1.5 animate-pop-in origin-top-left">
                <NavLink
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 text-sm text-ink/80 hover:bg-thread-50"
                >
                  الملف الشخصي
                </NavLink>
                <NavLink
                  to="/change-password"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 text-sm text-ink/80 hover:bg-thread-50"
                >
                  تغيير كلمة السر
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-right px-4 py-2 text-sm text-coral-600 hover:bg-coral-50"
                >
                  تسجيل الخروج
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
