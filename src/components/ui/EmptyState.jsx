export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center text-center py-16 px-6 animate-fade-up">
      <div className="h-16 w-16 rounded-2xl bg-thread-50 flex items-center justify-center text-thread-500 mb-4">
        {icon}
      </div>
      <h3 className="font-display font-semibold text-lg text-ink mb-1.5">{title}</h3>
      {description && <p className="text-sm text-ink/50 max-w-xs mb-5">{description}</p>}
      {action}
    </div>
  );
}
