import { AlertTriangle } from 'lucide-react';
import { useIncidents } from '../../../shared/hooks/useIncidentTable';
import type { Incident } from '../../../shared/hooks/useIncidentTable';
import { useLiveIncidentStore } from '../../../store/useLiveIncidentStore';
import { SampleBadge } from './SampleBadge';

type IncidentPreview = Pick<Incident, 'incidentId' | 'status' | 'priority' | 'type'> & { location: { name?: string } };

const sampleIncidents: IncidentPreview[] = [
  { incidentId: 'DEMO-01', status: 'ACTIVE', priority: 'MEDIUM', type: 'HIGH_HUMIDITY', location: { name: 'Example zone A' } },
  { incidentId: 'DEMO-02', status: 'ACTIVE', priority: 'HIGH', type: 'FIRE_DETECTION', location: { name: 'Example zone B' } },
  { incidentId: 'DEMO-03', status: 'RESOLVED', priority: 'LOW', type: 'ENERGY_ANOMALY', location: { name: 'Example zone C' } },
];

type Severity = 'high' | 'med' | 'low';

const SEVERITY_STYLES: Record<Severity, { label: string; className: string }> = {
  high: { label: 'HIGH', className: 'bg-red-500 text-red-950' },
  med: { label: 'MED', className: 'border border-amber-500 text-amber-500' },
  low: { label: 'LOW', className: 'border border-aman-blue text-aman-light' },
};

// API priority -> UI severity
function toSeverity(priority: Incident['priority']): Severity {
  if (priority === 'HIGH') return 'high';
  if (priority === 'MEDIUM') return 'med';
  return 'low';
}

// "FIRE_DETECTION" -> "Fire Detection"
function formatType(type: string): string {
  return type
    .toLowerCase()
    .split('_')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

export function ActiveIncidentsPanel() {
  const { Incidents, isSuccess } = useIncidents(undefined, true);
  const live = useLiveIncidentStore((state) => state.activeIncidents);
  const records = new Map<string, IncidentPreview>(Incidents.map((incident) => [incident.incidentId, incident]));
  for (const incident of live) records.set(incident.incidentId, incident);

  const showSample = records.size === 0;
  const displayed = showSample ? sampleIncidents : [...records.values()];
  const active = displayed.filter((i) => i.status === 'ACTIVE').length;
  const critical = displayed.filter((i) => i.priority === 'HIGH').length;
  const resolved = displayed.filter((i) => i.status === 'RESOLVED').length;

  const activeIncidents = displayed
    .filter((i) => i.status === 'ACTIVE')
    .slice(0, 5);

  return (
    <div className="relative h-full flex flex-col rounded-xl border border-aman-teal bg-aman-dark px-3 sm:px-4 py-3 sm:py-3.5 overflow-hidden">
      {/* HUD accent strip */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      {/* Header */}
      <div className="flex items-center justify-between mb-3 sm:mb-3.5 shrink-0 min-w-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-6.5 w-6.5 rounded-md bg-aman-teal flex items-center justify-center shrink-0">
            <AlertTriangle className="h-3.5 w-3.5 text-aman-light" />
          </div>
          <span className="text-[12px] sm:text-[13px] font-medium tracking-wide text-aman-white truncate">
            ACTIVE INCIDENTS
          </span>
        </div>
        {showSample && <SampleBadge />}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mb-3 sm:mb-3.5 shrink-0">
        <Stat label="ACTIVE" value={active} className="text-amber-500" />
        <Stat label="CRITICAL" value={critical} className="text-red-500" />
        <Stat label="RESOLVED" value={resolved} className="text-emerald-400" />
      </div>

      {/* Incident list */}
      <div className="flex flex-col gap-2 overflow-y-auto min-h-0">
        {showSample && isSuccess && <p className="text-[11px] text-aman-blue">No incidents reported in this feed.</p>}
        {activeIncidents.length === 0 && <p className="text-[12px] text-aman-blue">No active incidents.</p>}
        {activeIncidents.map((incident) => (
          <IncidentRow key={incident.incidentId} incident={incident} />
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] sm:text-[10px] tracking-wider text-aman-blue mb-1 truncate">{label}</p>
      <p className={`text-[18px] sm:text-[22px] font-medium leading-none tabular-nums ${className}`}>{value}</p>
    </div>
  );
}

function IncidentRow({ incident }: { incident: IncidentPreview }) {
  const badge = SEVERITY_STYLES[toSeverity(incident.priority)];
  const title = `${formatType(incident.type)} · ${incident.location.name ?? 'Location unavailable'}`;

  return (
    <div className="rounded-lg bg-aman-teal px-3 py-2 min-w-0">
      <div className="flex items-center justify-between mb-1 gap-2">
        <span className="text-[10px] text-aman-blue truncate">{incident.incidentId}</span>
        <span className={`text-[10px] font-medium px-2 py-0.5 rounded shrink-0 ${badge.className}`}>
          {badge.label}
        </span>
      </div>
      <p className="text-[13px] text-aman-white truncate">{title}</p>
    </div>
  );
}