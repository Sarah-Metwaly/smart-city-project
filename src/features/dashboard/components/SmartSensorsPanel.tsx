import { Zap } from 'lucide-react';
import { useFlameSensor } from '../../fire-department/hooks/useFlame';
import { useActivePower } from '../../energy-optimization/hooks/useActivePower';
import { SampleBadge } from './SampleBadge';

const SmartSensorPanel = () => {
  const {
    LDRData,
    hasLightReading,
    hasFlameReading,
    DHT11Value,
    MQResponse,
  } = useActivePower();
  const { flameSensorData } = useFlameSensor();

  const inputs = [
    { label: 'LDR', power: hasLightReading ? LDRData?.power : undefined, example: 0.52, color: '#14B8A6' },
    { label: 'DHT11', power: DHT11Value?.reported?.power, example: 0.18, color: '#3B82F6' },
    { label: 'MQ', power: MQResponse?.reported?.power, example: 0.78, color: '#F59E0B' },
    { label: 'Flame', power: hasFlameReading ? flameSensorData?.power : undefined, example: 0.25, color: '#FACC15' },
  ];
  const sampleCount = inputs.filter(({ power }) => power == null).length;
  const total = inputs.reduce((sum, { power, example }) => sum + (power ?? (sampleCount === inputs.length ? example : 0)), 0);
  const sensors = inputs.map(({ label, power, example, color }) => {
    const displayedPower = power ?? (sampleCount === inputs.length ? example : undefined);
    return {
      label, color, displayedPower,
      value: total && displayedPower != null ? Number((displayedPower / total * 100).toFixed(1)) : 0,
    };
  });

  const highest = sensors.reduce(
    (a, b) => (b.value > a.value ? b : a),
    sensors[0],
  );

  return (
    <div className="relative h-full flex flex-col rounded-xl border border-aman-teal bg-aman-dark px-3 sm:px-4 py-3 sm:py-3.5 overflow-hidden">
      {/* HUD accent strip */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0 min-w-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-6.5 w-6.5 rounded-md bg-aman-teal flex items-center justify-center shrink-0">
            <Zap className="h-3.5 w-3.5 text-aman-light" />
          </div>
          <span className="text-[12px] sm:text-[13px] font-medium tracking-wide text-aman-white truncate">
            SMART SENSOR POWER
          </span>
        </div>
        {sampleCount === inputs.length && <SampleBadge />}
        {sampleCount > 0 && sampleCount < inputs.length && <span className="shrink-0 text-[9px] uppercase text-aman-blue">Partial data</span>}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mb-2 shrink-0">
        <Stat
          label={sampleCount > 0 && sampleCount < inputs.length ? "KNOWN LOAD" : "TOTAL"}
          value={`${Number(total.toFixed(2))}W`}
          className="text-aman-white"
        />
        <Stat
          label="TOP LOAD"
          value={total ? highest.label : '—'}
          className="text-amber-500"
        />
        <Stat
          label="SHARE"
          value={`${highest.value}%`}
          className="text-emerald-400"
        />
      </div>

      {/* Stacked bar */}
      <div className="flex h-1.5 w-full rounded-full overflow-hidden mb-2 bg-white/5 shrink-0">
        {sensors.map((s) => (
          <div
            key={s.label}
            className="h-full transition-all duration-300"
            style={{ width: `${s.value}%`, backgroundColor: s.color }}
          />
        ))}
      </div>

      {/* Sensor grid — single row, 4 columns */}
      <div className="flex-1 min-h-0 grid grid-cols-4 gap-1.5 sm:gap-2">
        {sensors.map((s) => (
          <div
            key={s.label}
            className="rounded-lg bg-aman-teal/60 px-1.5 sm:px-2.5 py-1.5 flex flex-col items-center justify-center text-center gap-0.5 min-w-0"
          >
            <div className="flex items-center justify-center gap-1 min-w-0">
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor: s.color,
                  boxShadow: `0 0 6px ${s.color}88`,
                }}
              />
              <span className="text-[7px] sm:text-[8px] tracking-wider text-aman-blue uppercase truncate">
                {s.label}
              </span>
            </div>
            <span className="text-[11px] sm:text-[13px] font-mono font-semibold text-aman-white tabular-nums truncate">
              {s.displayedPower ?? '—'}
              {s.displayedPower != null && <span className="text-[7px] text-aman-blue ml-0.5">W</span>}
            </span>
            <span
              className="text-[9px] sm:text-[10px] font-mono font-bold tabular-nums"
              style={{ color: s.color }}
            >
              {s.displayedPower == null ? 'No data' : `${s.value}%`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

function Stat({
  label,
  value,
  className,
}: {
  label: string;
  value: string | number;
  className: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[8px] sm:text-[9px] tracking-wider text-aman-blue mb-0.5 truncate">
        {label}
      </p>
      <p
        className={`text-[13px] sm:text-[16px] font-medium leading-none truncate ${className}`}
      >
        {value}
      </p>
    </div>
  );
}

export default SmartSensorPanel;
