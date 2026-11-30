// import { Thermometer } from 'lucide-react';
// import { useAirQuality } from '../../air-quality/hooks/useAirQuality'; 
// import {
//   getCoStatus,
//   getCo2Status,
//   getHumidityStatus,
//   getPressureStatus,
//   getAQIColor,
//   getAQIMarkerLeft,
// } from '../../air-quality/helpers'; 

// const statusColor: Record<string, string> = {
//   normal: 'bg-emerald-400',
//   warning: 'bg-amber-500',
//   danger: 'bg-red-500',
//   stable: 'bg-aman-blue',
// };

// const statusTextColor: Record<string, string> = {
//   normal: 'text-emerald-400',
//   warning: 'text-amber-500',
//   danger: 'text-red-500',
//   stable: 'text-aman-blue',
// };

// interface Reading {
//   label: string;
//   value: string;
//   percent: number;
//   barClassName: string;
// }

// export function EnvironmentalPanel() {
//   const { data, isLoading, isError } = useAirQuality();

//   const overallStatus = data ? getCoStatus(data.mq135.co) : 'normal';
//   // ملحوظة: ده أسوأ حالة موجودة، مش بس الـ CO — شوف التعليق تحت

//   const readings: Reading[] = data
//     ? [
//         {
//           label: 'TEMPERATURE',
//           value: `${data.dht11.temperature}°C`,
//           percent: Math.min(100, Math.max(0, (data.dht11.temperature / 50) * 100)),
//           barClassName: statusColor.normal, // مفيش عندنا getTemperatureStatus جاهزة
//         },
//         {
//           label: 'AIR QUALITY',
//           value: `AQI ${data.mq135.aqi}`,
//           percent: parseFloat(getAQIMarkerLeft(data.mq135.aqi)),
//           barClassName: '', // هيتحدد بالـ inline style تحت باستخدام getAQIColor
//           aqiColor: getAQIColor(data.mq135.aqi),
//         } as Reading & { aqiColor: string },
//         {
//           label: 'HUMIDITY',
//           value: `${data.dht11.humidity}%`,
//           percent: data.dht11.humidity,
//           barClassName: statusColor[getHumidityStatus(data.dht11.humidity)],
//         },
//         {
//           label: 'CO2',
//           value: `${data.mq135.co2} ppm`,
//           percent: Math.min(100, (data.mq135.co2 / 2000) * 100),
//           barClassName: statusColor[getCo2Status(data.mq135.co2)],
//         },
//       ]
//     : [];

//   const statusLabel = overallStatus.toUpperCase();

//   return (
//     <div className="h-full flex flex-col rounded-xl border border-aman-teal bg-aman-dark px-4 py-3.5 overflow-hidden">
//       <div className="flex items-center justify-between mb-3 shrink-0">
//         <div className="flex items-center gap-2">
//           <div className="h-6.5 w-6.5 rounded-md bg-aman-teal flex items-center justify-center">
//             <Thermometer className="h-3.5 w-3.5 text-aman-light" />
//           </div>
//           <span className="text-[13px] font-medium tracking-wide text-aman-white">
//             ENVIRONMENTAL
//           </span>
//         </div>
//         <span className={`flex items-center gap-1.5 text-[11px] tracking-wider ${statusTextColor[overallStatus] ?? 'text-emerald-400'}`}>
//           <span className={`h-1.5 w-1.5 rounded-full ${statusColor[overallStatus] ?? 'bg-emerald-400'}`} />
//           {statusLabel}
//         </span>
//       </div>

//       {isLoading && <p className="text-[12px] text-aman-blue">Loading...</p>}
//       {isError && <p className="text-[12px] text-red-500">Failed to load environmental data.</p>}

//       {!isLoading && !isError && (
//         <div className="flex-1 flex flex-col gap-3 overflow-y-auto min-h-0">
//           {readings.map((reading) => (
//             <ReadingRow key={reading.label} reading={reading} />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// function ReadingRow({ reading }: { reading: Reading & { aqiColor?: string } }) {
//   return (
//     <div>
//       <div className="flex items-center justify-between mb-1">
//         <span className="text-[11px] tracking-wide text-aman-light">{reading.label}</span>
//         <span className="text-[13px] font-medium text-amber-500">{reading.value}</span>
//       </div>
//       <div className="h-1 rounded-full bg-aman-teal overflow-hidden">
//         <div
//           className={`h-full rounded-full ${reading.barClassName}`}
//           style={reading.aqiColor ? { width: `${reading.percent}%`, backgroundColor: reading.aqiColor } : { width: `${reading.percent}%` }}
//         />
//       </div>
//     </div>
//   );
// }




import { Thermometer } from 'lucide-react';
import { useAirQuality } from '../../air-quality/hooks/useAirQuality';
import {
  getCo2Status,
  getHumidityStatus,
  getAQIColor,
  getAQIMarkerLeft,
} from '../../air-quality/helpers';
import { SampleBadge } from './SampleBadge';

const statusColor: Record<string, string> = {
  normal: 'bg-emerald-400',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  stable: 'bg-aman-blue',
};

interface Reading {
  label: string;
  value: string;
  percent: number;
  barClassName: string;
  aqiColor?: string;
  sample: boolean;
}

export function EnvironmentalPanel() {
  const { data } = useAirQuality();
  const dht = data?.dht11.reported;
  const mq = data?.mq135.reported;
  const temperature = dht?.temperature ?? 24;
  const humidity = dht?.humidity ?? 49;
  const aqi = mq?.aqi ?? 42;
  const co2 = mq?.co2 ?? 510;
  const readings: Reading[] = [
    { label: 'TEMPERATURE', value: `${temperature}°C`, percent: Math.min(100, Math.max(0, temperature * 2)), barClassName: statusColor.normal, sample: dht?.temperature == null },
    { label: 'AIR QUALITY', value: `AQI ${aqi}`, percent: parseFloat(getAQIMarkerLeft(aqi)), barClassName: '', aqiColor: getAQIColor(aqi), sample: mq?.aqi == null },
    { label: 'HUMIDITY', value: `${humidity}%`, percent: Math.min(100, Math.max(0, humidity)), barClassName: statusColor[getHumidityStatus(humidity)], sample: dht?.humidity == null },
    { label: 'CO2', value: `${co2} ppm`, percent: Math.min(100, Math.max(0, co2 / 20)), barClassName: statusColor[getCo2Status(co2)], sample: mq?.co2 == null },
  ];
  const showSamples = readings.some((reading) => reading.sample);
  const showMixed = showSamples && readings.some((reading) => !reading.sample);

  return (
    <div className="relative h-full flex flex-col rounded-xl border border-aman-teal bg-aman-dark px-3 sm:px-4 py-3 sm:py-3.5 overflow-hidden">
      {/* HUD accent strip */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      <div className="flex items-center justify-between mb-3 shrink-0 min-w-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-6.5 w-6.5 rounded-md bg-aman-teal flex items-center justify-center shrink-0">
            <Thermometer className="h-3.5 w-3.5 text-aman-light" />
          </div>
          <span className="text-[12px] sm:text-[13px] font-medium tracking-wide text-aman-white truncate">
            ENVIRONMENTAL
          </span>
        </div>
        {showSamples && <SampleBadge mixed={showMixed} />}
      </div>

      <div className="flex-1 min-h-0 grid grid-rows-4 gap-2 sm:gap-2.5">
        {readings.map((reading) => (
          <ReadingRow key={reading.label} reading={reading} />
        ))}
      </div>
    </div>
  );
}

function ReadingRow({ reading }: { reading: Reading }) {
  return (
    <div className="flex flex-col justify-center min-w-0">
      <div className="flex items-center justify-between mb-1.5 gap-2">
        <span className="text-[10px] sm:text-[11px] tracking-wide text-aman-light truncate">{reading.label}</span>
        <span className="text-[12px] sm:text-[13px] font-medium text-amber-500 shrink-0 tabular-nums">{reading.sample && <span className="mr-1 text-[8px] uppercase text-amber-300">Sample</span>}{reading.value}</span>
      </div>
      <div className="h-1 rounded-full bg-aman-teal overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${reading.barClassName}`}
          style={
            reading.aqiColor
              ? { width: `${reading.percent}%`, backgroundColor: reading.aqiColor }
              : { width: `${reading.percent}%` }
          }
        />
      </div>
    </div>
  );
}