// Signature visual: a vertical "linking" line with a node, echoing the
// product's core idea — every post is a node linked into a longer thread.
export default function ThreadLine({ height = "100%", active = false }) {
  return (
    <div className="flex flex-col items-center w-6 shrink-0" style={{ height }}>
      <span
        className={`h-2.5 w-2.5 rounded-full ring-4 transition-colors ${
          active ? "bg-coral-500 ring-coral-100" : "bg-thread-400 ring-thread-100"
        }`}
      />
      <span className="flex-1 w-px bg-gradient-to-b from-thread-200 to-thread-100" />
    </div>
  );
}
