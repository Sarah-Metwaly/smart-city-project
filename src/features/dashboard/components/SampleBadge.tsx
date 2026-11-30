export function SampleBadge({ mixed = false }: { mixed?: boolean }) {
  return (
    <span
      className="shrink-0 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-amber-300"
      title={mixed ? 'Values marked Sample are examples' : 'Example values shown while no data is available'}
    >
      {mixed ? 'Includes samples' : 'Sample data'}
    </span>
  );
}
