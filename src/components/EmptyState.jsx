import { Inbox } from 'lucide-react';

export default function EmptyState({ title, description }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line bg-white px-6 py-12 text-center">
      <Inbox className="mx-auto mb-4 h-8 w-8 text-line" strokeWidth={1.5} />
      <p className="text-base font-semibold text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/60">{description}</p>
    </div>
  );
}
