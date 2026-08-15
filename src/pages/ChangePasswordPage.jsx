import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import * as authService from "../api/authService";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { validatePassword, hasErrors, PASSWORD_HINT } from "../utils/validators";

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ oldPassword: "", password: "", rePassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validatePassword(form);
    setErrors(v);
    if (hasErrors(v)) return;

    setApiError("");
    setLoading(true);
    try {
      await authService.changePassword(form);
      toast.success("اتغيرت كلمة السر بنجاح");
      navigate("/profile");
    } catch (err) {
      setApiError(err?.message || "معرفناش نغيّر كلمة السر");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm px-4 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-ink/50 hover:text-ink mb-6">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
        رجوع
      </button>

      <h1 className="font-display text-xl font-semibold mb-1">تغيير كلمة السر</h1>
      <p className="text-sm text-ink/45 mb-6">اختار كلمة سر قوية عشان تفضل محافظ على حسابك</p>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white border border-thread-100 p-6 shadow-card animate-fade-up">
        <Input label="كلمة السر الحالية" type="password" value={form.oldPassword} onChange={update("oldPassword")} error={errors.oldPassword} />
        <Input
          label="كلمة السر الجديدة"
          type="password"
          value={form.password}
          onChange={update("password")}
          error={errors.password}
          hint={!errors.password ? PASSWORD_HINT : undefined}
        />
        <Input label="تأكيد كلمة السر الجديدة" type="password" value={form.rePassword} onChange={update("rePassword")} error={errors.rePassword} />

        {apiError && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{apiError}</div>
        )}

        <Button type="submit" className="w-full" loading={loading}>حفظ كلمة السر الجديدة</Button>
      </form>
    </div>
  );
}
