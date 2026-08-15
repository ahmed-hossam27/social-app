import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <div className="flex items-center gap-2 mb-6">
        <span className="h-3 w-3 rounded-full bg-thread-400" />
        <span className="h-px w-10 bg-thread-200" />
        <span className="h-3 w-3 rounded-full bg-coral-400" />
      </div>
      <h1 className="font-display text-3xl font-semibold mb-2">الصفحة دي مش موجودة</h1>
      <p className="text-sm text-ink/45 mb-8 max-w-xs">
        يمكن اللينك غلط أو الصفحة اتشالت. ارجع للرئيسية وكمل.
      </p>
      <Link to="/"><Button>الرجوع للرئيسية</Button></Link>
    </div>
  );
}
