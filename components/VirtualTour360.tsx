'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import '@photo-sphere-viewer/core/index.css';
import {
  CameraOff,
  Compass,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Rotate3d,
  Smartphone,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { VirtualTourRoom } from '@/lib/types';

interface VirtualTour360Props {
  rooms: VirtualTourRoom[];
  propertyTitle: string;
}

interface PsvHandle {
  destroy: () => void;
  zoomIn: (step?: number) => void;
  zoomOut: (step?: number) => void;
  toggleFullscreen: () => void;
  toggleAutorotate: () => void;
  toggleGyroscope: () => Promise<boolean>;
}

export default function VirtualTour360({
  rooms,
  propertyTitle,
}: VirtualTour360Props) {
  const [activeRoomId, setActiveRoomId] = useState(rooms[0]?.id ?? 'living-room');
  const [autorotate, setAutorotate] = useState(true);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [gyroNotice, setGyroNotice] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  // Interactive fallback pan/zoom state (for environments without WebGL)
  const [panX, setPanX] = useState(50);
  const [panY, setPanY] = useState(50);
  const [fallbackZoom, setFallbackZoom] = useState(1.15);
  const draggingRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const psvContainerRef = useRef<HTMLDivElement | null>(null);
  const psvHandleRef = useRef<PsvHandle | null>(null);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];
  const hasPanorama = Boolean(activeRoom?.panoramaUrl);

  // Initialize Photo Sphere Viewer when room has a panorama URL
  useEffect(() => {
    const container = psvContainerRef.current;
    const panoramaUrl = activeRoom?.panoramaUrl;
    if (!container || !panoramaUrl) return;

    let cancelled = false;
    let localViewer: { destroy: () => void } | null = null;

    async function mountPsv() {
      try {
        const [{ Viewer }, { AutorotatePlugin }, { GyroscopePlugin }] =
          await Promise.all([
            import('@photo-sphere-viewer/core'),
            import('@photo-sphere-viewer/autorotate-plugin'),
            import('@photo-sphere-viewer/gyroscope-plugin'),
          ]);

        if (cancelled || !psvContainerRef.current) return;

        // Clear any leftover nodes
        psvContainerRef.current.innerHTML = '';

        const viewer = new Viewer({
          container: psvContainerRef.current,
          panorama: panoramaUrl as string,
          defaultYaw: activeRoom.defaultYaw ?? 0,
          defaultZoomLvl: 40,
          navbar: false,
          touchmoveTwoFingers: false,
          mousewheelCtrlKey: false,
          plugins: [
            [
              AutorotatePlugin,
              {
                autorotateSpeed: '0.6rpm',
                autostartDelay: 900,
              },
            ],
            [GyroscopePlugin, {}],
          ],
        });

        localViewer = viewer;
        const autorotatePlugin = viewer.getPlugin(
          AutorotatePlugin
        ) as unknown as {
          toggle: () => void;
          start: () => void;
          stop: () => void;
        } | null;
        const gyroPlugin = viewer.getPlugin(GyroscopePlugin) as unknown as {
          isSupported: () => Promise<boolean>;
          toggle: () => Promise<void>;
          isEnabled: () => boolean;
        } | null;

        psvHandleRef.current = {
          destroy: () => viewer.destroy(),
          zoomIn: () => viewer.zoomIn(12),
          zoomOut: () => viewer.zoomOut(12),
          toggleFullscreen: () => viewer.toggleFullscreen(),
          toggleAutorotate: () => autorotatePlugin?.toggle(),
          toggleGyroscope: async () => {
            if (!gyroPlugin) return false;
            const supported = await gyroPlugin.isSupported().catch(() => false);
            if (!supported) return false;
            await gyroPlugin.toggle();
            return gyroPlugin.isEnabled();
          },
        };

        setWebglFallback(false);
      } catch {
        if (!cancelled) {
          setWebglFallback(true);
        }
      }
    }

    mountPsv();

    return () => {
      cancelled = true;
      psvHandleRef.current = null;
      if (localViewer) {
        try {
          localViewer.destroy();
        } catch {
          // Ignore teardown errors
        }
      }
    };
  }, [activeRoom?.id, activeRoom?.panoramaUrl, activeRoom?.defaultYaw]);

  // Smooth autorotate animation in fallback mode
  useEffect(() => {
    if (!webglFallback || !autorotate || !hasPanorama) return;
    const interval = window.setInterval(() => {
      if (!draggingRef.current.active) {
        setPanX((prev) => (prev + 0.18) % 100);
      }
    }, 32);
    return () => window.clearInterval(interval);
  }, [webglFallback, autorotate, hasPanorama]);

  // Sync fullscreen indicator
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleAutorotate = () => {
    setAutorotate((prev) => !prev);
    psvHandleRef.current?.toggleAutorotate();
  };

  const handleToggleGyro = async () => {
    setGyroNotice(null);
    if (psvHandleRef.current) {
      const enabled = await psvHandleRef.current.toggleGyroscope();
      if (enabled) {
        setGyroEnabled(true);
      } else {
        setGyroEnabled(false);
        setGyroNotice('Gyroscope requires a mobile device orientation sensor.');
        window.setTimeout(() => setGyroNotice(null), 3500);
      }
      return;
    }

    // Fallback DeviceOrientation check
    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      setGyroEnabled((prev) => !prev);
    } else {
      setGyroNotice('Gyroscope requires a mobile orientation sensor.');
      setTimeout(() => setGyroNotice(null), 3500);
    }
  };

  const handleToggleFullscreen = () => {
    if (psvHandleRef.current && !webglFallback) {
      psvHandleRef.current.toggleFullscreen();
      return;
    }
    if (!document.fullscreenElement && stageRef.current) {
      stageRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleZoomIn = () => {
    if (psvHandleRef.current && !webglFallback) {
      psvHandleRef.current.zoomIn();
    } else {
      setFallbackZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))));
    }
  };

  const handleZoomOut = () => {
    if (psvHandleRef.current && !webglFallback) {
      psvHandleRef.current.zoomOut();
    } else {
      setFallbackZoom((z) => Math.max(1, Number((z - 0.2).toFixed(2))));
    }
  };

  const onFallbackPointerDown = (e: React.PointerEvent) => {
    draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
  };

  const onFallbackPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.x;
    const dy = e.clientY - draggingRef.current.y;
    draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
    setPanX((prev) => (prev - dx * 0.14 + 100) % 100);
    setPanY((prev) => Math.min(85, Math.max(15, prev - dy * 0.14)));
  };

  const onFallbackPointerUp = () => {
    draggingRef.current.active = false;
  };

  return (
    <section
      id="virtual-tour"
      aria-label="360 degree virtual tour"
      className="card-surface rounded-2xl overflow-hidden"
    >
      {/* Header & Room Tabs */}
      <div className="p-6 pb-4 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8643C] dark:text-[#E8A34F]">
              Interactive 360° Walkthrough
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
              360° Virtual Tour
            </h2>
          </div>
          <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
            <Rotate3d className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F]" />
            <span>Drag, touch, or enable gyroscope to inspect every angle</span>
          </p>
        </div>

        <div
          role="tablist"
          aria-label="360 Virtual Tour rooms"
          className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {rooms.map((room) => {
            const active = room.id === activeRoom?.id;
            return (
              <button
                key={room.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveRoomId(room.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
                  active
                    ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                    : 'bg-transparent text-[#1B1B1B] dark:text-[#F3EBDD] border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                }`}
              >
                {room.label}
                {!room.panoramaUrl && (
                  <span className="ml-1.5 opacity-60">(Pending)</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Viewer Stage */}
      <div
        ref={stageRef}
        className="relative w-full h-[380px] sm:h-[460px] bg-[#0B2B2B] select-none overflow-hidden"
      >
        {!hasPanorama ? (
          /* Graceful fallback when room has panoramaUrl: null */
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 text-[#F3EBDD]">
            <div className="w-14 h-14 rounded-2xl bg-[#FFFDF8]/10 border border-[#F3EBDD]/16 flex items-center justify-center mb-4">
              <CameraOff className="w-6 h-6 text-[#E8A34F]" />
            </div>
            <h3 className="font-display text-2xl font-medium text-[#FFFDF8]">
              {activeRoom?.label} 360° Capture Scheduled
            </h3>
            <p className="mt-2 text-sm text-[#9DB4A0] max-w-md">
              Equirectangular photography for the {activeRoom?.label.toLowerCase()} of {propertyTitle} is not yet uploaded. Swap any 2:1 equirectangular image into{' '}
              <code className="text-[#E8A34F]">virtualTourRooms[].panoramaUrl</code> to activate this room immediately.
            </p>
            <button
              type="button"
              onClick={() => {
                const firstAvailable = rooms.find((r) => Boolean(r.panoramaUrl));
                if (firstAvailable) setActiveRoomId(firstAvailable.id);
              }}
              className="mt-5 h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
            >
              Return to Living Room 360°
            </button>
          </div>
        ) : (
          <>
            {/* Photo Sphere Viewer WebGL container */}
            <div
              ref={psvContainerRef}
              className={`w-full h-full ${webglFallback ? 'hidden' : 'block'}`}
            />

            {/* Resilient interactive equirectangular pan fallback when WebGL is unavailable */}
            {webglFallback && activeRoom.panoramaUrl && (
              <div
                onPointerDown={onFallbackPointerDown}
                onPointerMove={onFallbackPointerMove}
                onPointerUp={onFallbackPointerUp}
                onPointerLeave={onFallbackPointerUp}
                className="relative w-full h-full cursor-grab active:cursor-grabbing overflow-hidden touch-none"
              >
                <div
                  className="w-full h-full relative transition-transform duration-75"
                  style={{
                    transform: `scale(${fallbackZoom})`,
                  }}
                >
                  <Image
                    src={activeRoom.panoramaUrl}
                    alt={`360 panorama of ${activeRoom.label}`}
                    fill
                    sizes="100vw"
                    referrerPolicy="no-referrer"
                    className="object-cover pointer-events-none"
                    style={{
                      objectPosition: `${panX}% ${panY}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Room Caption Overlay (Top Left) */}
            <div className="absolute top-4 left-4 z-20 max-w-sm bg-[#0B2B2B]/84 backdrop-blur-md text-[#FFFDF8] px-3.5 py-2.5 rounded-xl border border-[#F3EBDD]/16 pointer-events-none">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#E8A34F] font-semibold">
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {activeRoom.label}
                  {activeRoom.dimensions ? ` · ${activeRoom.dimensions}` : ''}
                </span>
              </div>
              <p className="text-xs text-[#F3EBDD]/85 mt-0.5 line-clamp-2">
                {activeRoom.caption}
              </p>
            </div>

            {/* Interactive Controls Toolbar (Bottom Center) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0B2B2B]/88 backdrop-blur-md border border-[#F3EBDD]/18 text-[#FFFDF8] shadow-lg">
              <button
                type="button"
                onClick={handleToggleAutorotate}
                aria-label={autorotate ? 'Pause autorotate' : 'Start autorotate'}
                className={`h-8 px-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  autorotate
                    ? 'bg-[#C8643C] text-[#FFFDF8]'
                    : 'hover:bg-[#FFFDF8]/12 text-[#F3EBDD]'
                }`}
              >
                {autorotate ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">Autorotate</span>
              </button>

              <button
                type="button"
                onClick={handleToggleGyro}
                aria-label="Toggle gyroscope"
                className={`h-8 px-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  gyroEnabled
                    ? 'bg-[#E8A34F] text-[#0B2B2B]'
                    : 'hover:bg-[#FFFDF8]/12 text-[#F3EBDD]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Gyroscope</span>
              </button>

              <div className="w-px h-5 bg-[#FFFDF8]/20 mx-0.5" />

              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Zoom out panorama"
                className="w-8 h-8 rounded-lg hover:bg-[#FFFDF8]/12 flex items-center justify-center cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Zoom in panorama"
                className="w-8 h-8 rounded-lg hover:bg-[#FFFDF8]/12 flex items-center justify-center cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="w-8 h-8 rounded-lg hover:bg-[#FFFDF8]/12 flex items-center justify-center cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>

            {gyroNotice && (
              <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 bg-[#0B2B2B]/92 text-[#E8A34F] text-xs px-3.5 py-1.5 rounded-lg border border-[#E8A34F]/35 whitespace-nowrap">
                {gyroNotice}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
