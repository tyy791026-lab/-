import GlassCard from './GlassCard';

export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <GlassCard className="group p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-ink/50">{label}</p>
          <p className="mt-3 text-4xl font-black tracking-normal text-ink">{value}</p>
        </div>
        {Icon ? (
          <span className="grid h-12 w-12 place-items-center rounded-md border border-line bg-muted text-ink/60 transition duration-300 group-hover:scale-105">
            <Icon className="h-5 w-5" strokeWidth={1.8} />
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-4 text-sm leading-6 text-ink/60">{hint}</p> : null}
    </GlassCard>
  );
}
