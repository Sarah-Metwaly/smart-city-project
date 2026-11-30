import { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import { VideoOff } from 'lucide-react';
import { useLiveIncidentStore } from '../../../store/useLiveIncidentStore';

interface LiveStreamProps {
  incidentId?: string;
  streamUrl?: string;
}

function canLoadStream(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const protocol = new URL(url, window.location.href).protocol;
    return protocol === 'https:' || (protocol === 'http:' && window.location.protocol === 'http:');
  } catch {
    return false;
  }
}

export default function LiveStream({ incidentId, streamUrl: overrideStreamUrl }: LiveStreamProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playingUrl, setPlayingUrl] = useState<string>();

  const activeIncidents = useLiveIncidentStore((s) => s.activeIncidents);

  const incident = useMemo(() => {
    if (incidentId) {
      return activeIncidents.find((inc) => inc.incidentId === incidentId) ?? null;
    }
    return activeIncidents.find((inc) => inc.status === 'ACTIVE') ?? null;
  }, [activeIncidents, incidentId]);

  // Total count of incidents currently ACTIVE — shown in the header banner,
  const activeAlertsCount = useMemo(
    () => activeIncidents.filter((inc) => inc.status === 'ACTIVE').length,
    [activeIncidents]
  );

  const streamUrl = [overrideStreamUrl, incident?.media?.liveFeedUrl, import.meta.env.VITE_CAMERA_STREAM_URL]
    .find(canLoadStream) ?? '';
  const isStreamActive = !!streamUrl && playingUrl === streamUrl;
  const zone = incident?.location?.zone ?? incident?.location?.name ?? '—';
  const priorityLevel = incident?.priority ?? '—';
  const displayIncidentId = incident?.incidentId ?? '—';

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !streamUrl) return;

    let hls: Hls | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;

    const play = () => { void video.play().catch(() => setPlayingUrl(undefined)); };
    const retryStream = (load: () => void) => {
      setPlayingUrl(undefined);
      if (retry) clearTimeout(retry);
      retry = setTimeout(load, 10_000);
    };

    if (Hls.isSupported()) {
      const player = new Hls({ liveSyncDurationCount: 1, liveMaxLatencyDurationCount: 3 });
      hls = player;
      player.on(Hls.Events.MANIFEST_PARSED, play);
      player.on(Hls.Events.ERROR, (_event, error) => {
        if (error.fatal) retryStream(() => player.loadSource(streamUrl));
      });
      player.loadSource(streamUrl);
      player.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', play);
    }

    return () => {
      if (retry) clearTimeout(retry);
      hls?.destroy();
      video.removeEventListener('loadedmetadata', play);
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [streamUrl]);

  return (
    <div className="overflow-hidden border rounded-xl border-red-500/40 bg-aman-black">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-red-500/30 bg-red-950/10">
        <div className="flex items-center gap-2 px-3 py-1 border rounded-md bg-red-500/10 border-red-500/40">
          <span className="relative flex w-1.5 h-1.5">
            <span className="absolute inline-flex w-full h-full bg-red-500 rounded-full opacity-75 animate-ping"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
          </span>
          <span className="text-red-500 text-[11px] font-bold uppercase tracking-wide">
            AI Surveillance: {activeAlertsCount} Alerts_Active
          </span>
        </div>

        <span className="text-aman-white/60 text-[12px] font-mono tracking-wide">
          {displayIncidentId} — {zone}
        </span>
      </div>

      {/* Video Area */}
      <div className="relative w-full h-[320px] overflow-hidden bg-black">
        <video
          ref={videoRef}
          className="object-cover w-full h-full"
          muted
          controls={false}
          playsInline
          onPlaying={() => setPlayingUrl(streamUrl)}
          onWaiting={() => setPlayingUrl(undefined)}
          onError={() => setPlayingUrl(undefined)}
          onEnded={() => setPlayingUrl(undefined)}
        />

        {!isStreamActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(ellipse_at_center,#18313c,#080e15)] px-4 text-center text-aman-white/70">
            <VideoOff className="size-9 text-aman-blue" aria-hidden="true" />
            <span className="text-sm font-semibold">Camera unavailable</span>
            <span className="text-xs">The live feed appears here when the stream is available.</span>
          </div>
        )}

        {isStreamActive && (
          <span className="absolute top-4 left-4 rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase text-white">
            Live
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-5 py-2.5 border-t border-red-500/30 bg-red-950/10">
        <span className="text-aman-white/50 text-[10px] uppercase tracking-wide font-mono">
          View Mode: Single | Priority Level: {priorityLevel}
        </span>
        <span className="text-aman-white/50 text-[10px] uppercase tracking-wide font-mono">
          Source: AI_Priority_Routing
        </span>
      </div>
    </div>
  );
}