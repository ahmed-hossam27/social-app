import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import AuthLayout from "../components/layout/AuthLayout";
import { validateLogin, hasErrors } from "../utils/validators";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateLogin(form);
    setErrors(v);
    if (hasErrors(v)) return;

    setApiError("");
    setLoading(true);
    try {
      await login(form);
      toast.success("أهلاً بيك تاني!");
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setApiError(err?.message || "بيانات الدخول غلط");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="animate-fade-up">
        <div className="mb-8">
          <h1 className="font-display text-[1.75rem] font-semibold text-ink">أهلاً بيك تاني</h1>
          <p className="text-sm text-ink/45 mt-1.5">سجل دخول عشان تكمل من وقفت</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="الإيميل أو اليوزرنيم"
            placeholder="you@example.com"
            value={form.identifier}
            onChange={update("identifier")}
            error={errors.identifier}
          />
          <Input label="كلمة السر" type="password" placeholder="••••••••" value={form.password} onChange={update("password")} error={errors.password} />

          {apiError && (
            <div className="text-xs text-coral-700 bg-coral-50 border border-coral-100 rounded-lg px-3.5 py-2.5">
              {apiError}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full" loading={loading}>
            تسجيل الدخول
          </Button>
        </form>

        <p className="text-center text-sm text-ink/45 mt-8">
          مالكش حساب؟{" "}
          <Link to="/signup" className="text-ink font-medium hover:underline">
            اعمل حساب جديد
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
