import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import AuthLayout from "../components/layout/AuthLayout";
import { validateSignup, hasErrors, PASSWORD_HINT } from "../utils/validators";

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    rePassword: "",
    dateOfBirth: "",
    gender: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateSignup(form);
    setErrors(v);
    if (hasErrors(v)) return;

    setApiError("");
    setLoading(true);
    try {
      const payload = await register(form);
      if (payload?.data?.token || payload?.token) {
        toast.success("تم إنشاء الحساب بنجاح!");
        navigate("/", { replace: true });
      } else {
        toast.success("اتعمل الحساب، سجل دخول دلوقتي");
        navigate("/login", { replace: true });
      }
    } catch (err) {
      setApiError(err?.message || "فشل إنشاء الحساب");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="animate-fade-up">
        <div className="mb-8">
          <h1 className="font-display text-[1.75rem] font-semibold text-ink">اعمل حساب جديد</h1>
          <p className="text-sm text-ink/45 mt-1.5">انضم لمجتمع Pulse وابدأ تشارك أفكارك</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input label="الاسم" placeholder="اسمك الكامل" value={form.name} onChange={update("name")} error={errors.name} />
          <Input label="البريد الإلكتروني" type="email" placeholder="you@example.com" value={form.email} onChange={update("email")} error={errors.email} />
          <Input
            label="كلمة السر"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={update("password")}
            error={errors.password}
            hint={!errors.password ? PASSWORD_HINT : undefined}
          />
          <Input label="تأكيد كلمة السر" type="password" placeholder="••••••••" value={form.rePassword} onChange={update("rePassword")} error={errors.rePassword} />

          <div className="h-px bg-ink/8" />

          <Input
            label="تاريخ الميلاد"
            type="date"
            value={form.dateOfBirth}
            onChange={update("dateOfBirth")}
            error={errors.dateOfBirth}
            max={new Date().toISOString().split("T")[0]}
          />

          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-ink/45">النوع</span>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { value: "male", label: "ذكر" },
                { value: "female", label: "أنثى" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, gender: opt.value }))}
                  className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors
                    ${form.gender === opt.value
                      ? "border-thread-600 bg-thread-50 text-thread-800"
                      : "border-ink/10 text-ink/55 hover:border-ink/20"}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {errors.gender && <span className="text-xs text-coral-600">{errors.gender}</span>}
          </div>

          {apiError && (
            <div className="text-xs text-coral-700 bg-coral-50 border border-coral-100 rounded-lg px-3.5 py-2.5">
              {apiError}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full" loading={loading}>
            إنشاء الحساب
          </Button>
        </form>

        <p className="text-center text-sm text-ink/45 mt-8">
          عندك حساب بالفعل؟{" "}
          <Link to="/login" className="text-ink font-medium hover:underline">
            سجل دخول
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
