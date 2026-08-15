import PulseMark from "../ui/PulseMark";

// Signature panel: a small syntax-highlighted code editor, typing itself
// out — this is a community of dev students sharing their work, so the
// signature is drawn from their own world instead of generic marketing
// decoration.
const CODE_LINES = [
  { tokens: [{ t: "const", c: "kw" }, { t: " community", c: "var" }, { t: " = ", c: "op" }, { t: "new", c: "kw" }, { t: " Pulse", c: "fn" }, { t: "();", c: "op" }] },
  { tokens: [] },
  { tokens: [{ t: "community", c: "var" }, { t: ".", c: "op" }, { t: "share", c: "fn" }, { t: "(", c: "op" }, { t: "idea", c: "var" }, { t: ");", c: "op" }] },
  { tokens: [{ t: "community", c: "var" }, { t: ".", c: "op" }, { t: "onComment", c: "fn" }, { t: "((", c: "op" }, { t: "reply", c: "var" }, { t: ") => {", c: "op" }] },
  { tokens: [{ t: "  return", c: "kw" }, { t: " support", c: "var" }, { t: ".", c: "op" }, { t: "grow", c: "fn" }, { t: "();", c: "op" }] },
  { tokens: [{ t: "});", c: "op" }] },
  { tokens: [] },
  { tokens: [{ t: "// keep building 🚀", c: "cm" }] },
];

const TOKEN_COLORS = {
  kw: "text-coral-300",
  fn: "text-thread-300",
  var: "text-paper/85",
  op: "text-paper/40",
  cm: "text-paper/30",
};

function CodePanel() {
  return (
    <div className="w-full max-w-[340px] mx-auto rounded-xl overflow-hidden shadow-pop ring-1 ring-white/10 bg-[#0B0E12]">
      <div className="flex items-center gap-1.5 px-4 py-3 bg-white/[0.03] border-b border-white/5">
        <span className="h-2.5 w-2.5 rounded-full bg-coral-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-thread-300/60" />
        <span className="h-2.5 w-2.5 rounded-full bg-paper/20" />
        <span className="mr-auto text-[10px] font-mono text-paper/25">pulse.js</span>
      </div>
      <div className="px-4 py-4 font-mono text-[12.5px] leading-[1.9]">
        {CODE_LINES.map((line, i) => (
          <div key={i} className="flex gap-3">
            <span className="text-paper/15 select-none w-3 text-left shrink-0">{i + 1}</span>
            <span className="whitespace-pre">
              {line.tokens.map((tok, j) => (
                <span key={j} className={TOKEN_COLORS[tok.c]}>{tok.t}</span>
              ))}
              {i === CODE_LINES.length - 2 && (
                <span className="inline-block w-[7px] h-[14px] bg-thread-400 ml-0.5 align-middle animate-caret" />
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const FEATURES = [
  { title: "شارك أفكارك", desc: "بوست بصورة أو من غير — وصوتك يوصل لمجتمعك فورًا." },
  { title: "نقاش حقيقي", desc: "تعليقات، لايكات، وردود بتوصل كل بوست بقصة أطول." },
  { title: "تحكّم كامل", desc: "عدّل أو احذف أي حاجة نشرتها في أي وقت." },
];

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Form panel — first in DOM so it lands on the right in RTL */}
      <div className="flex items-center justify-center px-4 py-10 sm:py-16 order-1">
        <div className="w-full max-w-sm">{children}</div>
      </div>

      {/* Signature panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-ink p-12 order-2">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-thread-700/25 blur-3xl" />
        <div className="absolute bottom-10 right-0 h-64 w-64 rounded-full bg-coral-700/15 blur-3xl" />

        <div className="relative flex items-center gap-2.5 text-paper">
          <PulseMark size={36} />
          <span className="font-display font-semibold text-lg tracking-tight">Pulse</span>
        </div>

        <div className="relative flex-1 flex items-center justify-center py-10">
          <CodePanel />
        </div>

        <div className="relative">
          <p className="font-mono text-[11px] text-thread-400/70 mb-3">// مجتمعنا</p>
          <h2 className="font-display text-2xl leading-[1.3] font-semibold text-balance mb-6 text-paper">
            كل خط كود ليه قصة، شاركها.
          </h2>
          <div className="space-y-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-thread-400 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-paper/85">{f.title}</p>
                  <p className="text-xs text-paper/40 mt-0.5 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-paper/25 font-mono mt-8">Route Academy · Frontend Diploma Project</p>
        </div>
      </div>
    </div>
  );
}
