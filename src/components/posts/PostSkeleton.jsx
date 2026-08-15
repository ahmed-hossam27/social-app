export default function PostSkeleton() {
  return (
    <div className="rounded-2xl border border-thread-100 bg-white p-5 flex gap-3.5">
      <div className="h-11 w-11 rounded-full skeleton shrink-0" />
      <div className="flex-1 space-y-3">
        <div className="h-3.5 w-32 rounded skeleton" />
        <div className="h-3.5 w-full rounded skeleton" />
        <div className="h-3.5 w-4/5 rounded skeleton" />
        <div className="h-32 w-full rounded-xl skeleton" />
      </div>
    </div>
  );
}
