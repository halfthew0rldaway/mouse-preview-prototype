import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, Github } from 'lucide-react';

const SECTIONS = [
  {
    start: 0.0,
    end: 0.15,
    content: (
      <div className="flex flex-col items-center justify-start pt-[12vh] md:pt-[15vh] w-full h-full text-center px-6">
        <h1 className="text-[clamp(2.5rem,5vw,70px)] font-medium tracking-tight leading-[0.9] uppercase mb-6 text-[#111111] max-w-4xl mx-auto opacity-90">
          An absurd amount<br />of engineering.
        </h1>
        <div className="mt-6 max-w-[340px] md:max-w-[420px] text-center">
          <p className="text-[10px] md:text-xs font-mono font-bold uppercase tracking-[0.2em] opacity-40 mb-2 text-[#111111]">The M_01 Hyper-Engineered Device</p>
          <p className="text-sm md:text-base italic font-serif opacity-80 leading-relaxed text-[#111111]">
            Just to aggressively mark emails as read.
          </p>
        </div>
        <div className="absolute bottom-12 flex flex-col items-center opacity-70 animate-bounce">
          <span className="text-[10px] font-mono tracking-[0.2em] uppercase mb-4 text-[#111111] opacity-40">Scroll to disassemble</span>
          <ArrowDown className="w-4 h-4 text-[#111111]" />
        </div>
      </div>
    )
  },
  {
    start: 0.20,
    end: 0.35,
    content: (
      <div className="flex flex-col items-start justify-center w-full h-full px-10 md:px-20 lg:px-[15vw]">
        <div className="max-w-[320px] md:max-w-[420px] lg:max-w-[500px]">
          <p className="text-[10px] md:text-xs font-mono uppercase mb-4 text-[#111111] font-bold tracking-[0.2em] opacity-40">01 — Precision</p>
          <h2 className="text-[clamp(2.5rem,4.5vw,65px)] font-medium tracking-tight leading-[0.9] uppercase text-[#111111] opacity-90">
            We reinvented<br/>the wheel.
          </h2>
          <div className="mt-6">
            <p className="text-sm md:text-base italic font-serif opacity-80 leading-relaxed text-[#111111]">
              Machined from aerospace-grade aluminum. Because you absolutely deserve tactical, military-grade feedback when scrolling past terms and conditions you won't read.
            </p>
          </div>
        </div>
      </div>
    )
  },
  {
    start: 0.40,
    end: 0.55,
    content: (
      <div className="flex flex-col items-end justify-center w-full h-full px-10 md:px-20 lg:px-[15vw] text-right">
        <div className="max-w-[320px] md:max-w-[420px] lg:max-w-[500px]">
          <p className="text-[10px] md:text-xs tracking-[0.2em] font-mono uppercase mb-4 text-[#111111] opacity-40 font-bold">02 — Endurance</p>
          <h2 className="text-[clamp(2.5rem,4.5vw,65px)] font-medium tracking-tight leading-[0.9] uppercase text-[#111111] opacity-90 ml-auto">
            Outlasts your<br />ambition.
          </h2>
          <div className="mt-6 ml-auto">
            <p className="text-sm md:text-base italic font-serif opacity-80 leading-relaxed text-[#111111]">
              Battery life measured in fiscal quarters, not hours. Charge it once, immediately lose the proprietary cable, and buy a new mouse next year.
            </p>
          </div>
        </div>
      </div>
    )
  }
];

const SPECS = [
  {
    id: 'spec-1',
    title: 'UNNECESSARY TITANIUM',
    desc: 'Lightweight enough to forget you own it. Expensive enough to regret losing it.',
    containerClass: 'absolute top-[20%] left-[3vw]',
    alignClass: 'items-start',
    lineColor: 'bg-[#FF8A65]',
    textAlign: 'text-left',
    activationStart: 0.65,
    activationEnd: 0.75,
  },
  {
    id: 'spec-2',
    title: 'OVERCLOCKED SENSOR',
    desc: 'Tracks dust particles on your desk with lethal, completely unnecessary precision.',
    containerClass: 'absolute top-[30%] right-[3vw]',
    alignClass: 'items-end',
    lineColor: 'bg-[#111111]',
    textAlign: 'text-right',
    activationStart: 0.70,
    activationEnd: 0.80,
  },
  {
    id: 'spec-3',
    title: 'TACTILE SWITCHES',
    desc: 'So loud and clicky, your coworkers will actively begin complaining to HR.',
    containerClass: 'absolute bottom-[30%] left-[3vw]',
    alignClass: 'items-start',
    lineColor: 'bg-[#111111]',
    textAlign: 'text-left',
    activationStart: 0.75,
    activationEnd: 0.85,
  },
  {
    id: 'spec-4',
    title: 'MICRO-COMPONENTS',
    desc: 'If one of these breaks, literally just throw the whole thing away and buy another.',
    containerClass: 'absolute bottom-[16%] right-[3vw]',
    alignClass: 'items-end',
    lineColor: 'bg-[#FF8A65]',
    textAlign: 'text-right',
    activationStart: 0.80,
    activationEnd: 0.90,
  }
];

// ─── Frame Extraction Engine with Cache API ────────────────────────────────────
// Pre-decodes the entire video into individual frames stored as ImageBitmap.
// Frames are cached in the browser's Cache API so extraction only happens ONCE.
// Subsequent visits load from cache instantly (~200ms vs ~3s extraction).
const TOTAL_FRAMES = 150;
const CACHE_NAME = 'scroll-video-frames-v1'; // Bump version to invalidate cache
const CACHE_KEY_PREFIX = 'frame-';

// Convert canvas frame to a compact WebP blob for cache storage
function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob || new Blob());
    }, 'image/webp', 0.85);
  });
}

// Try loading all frames from Cache API
async function loadFramesFromCache(numFrames: number, onProgress: (p: number) => void): Promise<ImageBitmap[] | null> {
  try {
    const cache = await caches.open(CACHE_NAME);
    const frames: ImageBitmap[] = [];

    for (let i = 0; i < numFrames; i++) {
      const response = await cache.match(`/${CACHE_KEY_PREFIX}${i}`);
      if (!response) return null; // Cache incomplete, need full extraction

      const blob = await response.blob();
      const bitmap = await createImageBitmap(blob);
      frames.push(bitmap);
      onProgress((i + 1) / numFrames);
    }

    return frames;
  } catch {
    return null; // Cache API unavailable or corrupted
  }
}

// Extract frames from video and store them in Cache API
async function extractAndCacheFrames(
  videoSrc: string, 
  numFrames: number, 
  onProgress: (p: number) => void
): Promise<ImageBitmap[]> {
  // First, extract all frames
  const frames = await extractFramesRaw(videoSrc, numFrames, onProgress);

  // Then cache them in the background (non-blocking)
  cacheFramesInBackground(frames);

  return frames;
}

// Background caching — doesn't block the UI
async function cacheFramesInBackground(frames: ImageBitmap[]) {
  try {
    const cache = await caches.open(CACHE_NAME);
    const canvas = document.createElement('canvas');
    
    if (frames.length === 0) return;
    canvas.width = frames[0].width;
    canvas.height = frames[0].height;
    const ctx = canvas.getContext('2d')!;

    for (let i = 0; i < frames.length; i++) {
      ctx.drawImage(frames[i], 0, 0);
      const blob = await canvasToBlob(canvas);
      const response = new Response(blob, {
        headers: { 'Content-Type': 'image/webp' }
      });
      await cache.put(`/${CACHE_KEY_PREFIX}${i}`, response);
      
      // Yield to main thread every 10 frames to avoid jank
      if (i % 10 === 0) await new Promise(r => setTimeout(r, 0));
    }
  } catch {
    // Caching failed silently — next visit will just re-extract
  }
}

// Raw frame extraction (no caching logic)
function extractFramesRaw(videoSrc: string, numFrames: number, onProgress: (p: number) => void): Promise<ImageBitmap[]> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = videoSrc;

    const frames: ImageBitmap[] = [];
    let currentFrame = 0;

    video.addEventListener('loadedmetadata', () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: false })!;

      const duration = video.duration;
      const interval = duration / (numFrames - 1);

      const extractNext = () => {
        if (currentFrame >= numFrames) {
          video.remove();
          resolve(frames);
          return;
        }

        const targetTime = Math.min(currentFrame * interval, duration - 0.01);
        video.currentTime = targetTime;
      };

      video.addEventListener('seeked', async () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        try {
          const bitmap = await createImageBitmap(canvas);
          frames.push(bitmap);
        } catch {
          try {
            const bitmap = await createImageBitmap(video);
            frames.push(bitmap);
          } catch {
            // Skip frame
          }
        }

        currentFrame++;
        onProgress(currentFrame / numFrames);
        extractNext();
      });

      extractNext();
    });

    video.addEventListener('error', () => {
      reject(new Error('Failed to load video for frame extraction'));
    });
  });
}

// Main entry point: tries cache first, falls back to extraction
async function getFrames(videoSrc: string, numFrames: number, onProgress: (p: number) => void): Promise<ImageBitmap[]> {
  // Try cache first (instant on repeat visits)
  const cached = await loadFramesFromCache(numFrames, onProgress);
  if (cached) return cached;

  // First visit: extract and cache for next time
  return extractAndCacheFrames(videoSrc, numFrames, onProgress);
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const specRefs = useRef<(HTMLDivElement | null)[]>([]);
  const statusRef = useRef<HTMLSpanElement>(null);
  const lockStatusRef = useRef<HTMLSpanElement>(null);

  // Scroll state
  const targetScroll = useRef(0);
  const currentScroll = useRef(0);
  const springVelocity = useRef(0);
  const rawScrollProgress = useRef(0);
  const activeSnapRef = useRef<number | null>(null);
  const scrollTimeoutRef = useRef<any>(null);
  const prevTimestamp = useRef(0);

  // Frame buffer
  const framesRef = useRef<ImageBitmap[]>([]);
  const lastDrawnFrame = useRef(-1);

  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Spring constants — tuned for responsive but smooth feel
  const SPRING_STIFFNESS = 180;
  const SPRING_DAMPING = 28;
  const SPRING_MASS = 1.0;

  // ─── Frame Extraction on Mount ─────────────────────────────────────────────
  useEffect(() => {
    document.body.style.backgroundColor = "#f4f4f4";

    getFrames('/animated.mp4', TOTAL_FRAMES, (progress) => {
      setLoadProgress(progress);
    }).then((frames) => {
      framesRef.current = frames;
      setIsLoaded(true);

      // Draw first frame immediately
      if (canvasRef.current && frames.length > 0) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          canvasRef.current.width = frames[0].width;
          canvasRef.current.height = frames[0].height;
          ctx.drawImage(frames[0], 0, 0);
        }
      }
    }).catch((err) => {
      console.error('Frame extraction failed:', err);
    });

    return () => {
      // Cleanup ImageBitmaps
      framesRef.current.forEach(bmp => bmp.close());
      framesRef.current = [];
    };
  }, []);

  // ─── Scroll Handler ────────────────────────────────────────────────────────
  useEffect(() => {
    const handleScroll = () => {
      const scrollMax = document.documentElement.scrollHeight - window.innerHeight;
      const rawProgress = scrollMax > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollMax)) : 0;
      rawScrollProgress.current = rawProgress;
      
      const SNAP_POINTS = [0.0, 0.275, 0.475, 0.85, 1.0];
      const BREAK_THRESHOLD = 0.045;
      const ENGAGE_THRESHOLD = 0.025;

      // Break magnetic lock if user scrolls forcefully
      if (activeSnapRef.current !== null) {
        const distance = Math.abs(rawProgress - activeSnapRef.current);
        if (distance > BREAK_THRESHOLD) {
          activeSnapRef.current = null;
        }
      }

      // If unlocked, 1:1 map target to native scroll
      if (activeSnapRef.current === null) {
        targetScroll.current = rawProgress;
      }

      // Re-engage magnetism after scroll stops
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = setTimeout(() => {
        if (activeSnapRef.current === null) {
          let closest = null;
          let minDiff = Infinity;
          for (const p of SNAP_POINTS) {
            const diff = Math.abs(rawScrollProgress.current - p);
            if (diff < minDiff) {
              minDiff = diff;
              closest = p;
            }
          }
          if (closest !== null && minDiff < ENGAGE_THRESHOLD && minDiff > 0.001) {
            activeSnapRef.current = closest;
          }
        }
      }, 120);
    };
    
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  // ─── Render Loop ───────────────────────────────────────────────────────────
  useEffect(() => {
    let frameId: number;

    const renderLoop = (timestamp: number) => {
      // DeltaTime for frame-rate independent physics
      if (prevTimestamp.current === 0) prevTimestamp.current = timestamp;
      const rawDt = (timestamp - prevTimestamp.current) / 1000;
      const dt = Math.min(rawDt, 0.1);
      prevTimestamp.current = timestamp;

      // Pull target towards snap point if locked
      if (activeSnapRef.current !== null) {
        targetScroll.current += (activeSnapRef.current - targetScroll.current) * 0.05;
      }

      // ── Spring physics (semi-implicit Euler) ──
      const displacement = currentScroll.current - targetScroll.current;
      const springForce = -SPRING_STIFFNESS * displacement;
      const dampingForce = -SPRING_DAMPING * springVelocity.current;
      const acceleration = (springForce + dampingForce) / SPRING_MASS;

      springVelocity.current += acceleration * dt;
      currentScroll.current += springVelocity.current * dt;

      // Clamp
      if (currentScroll.current < 0) {
        currentScroll.current = 0;
        springVelocity.current = 0;
      } else if (currentScroll.current > 1) {
        currentScroll.current = 1;
        springVelocity.current = 0;
      }

      // Rest detection
      if (Math.abs(displacement) < 0.00005 && Math.abs(springVelocity.current) < 0.0001) {
        currentScroll.current = targetScroll.current;
        springVelocity.current = 0;
      }

      // ── Draw interpolated frame to canvas (INSTANT — no decoder latency) ──
      // Instead of snapping to nearest frame, we blend two adjacent frames
      // proportionally. This eliminates micro-stepping between discrete frames.
      const frames = framesRef.current;
      if (frames.length > 0 && canvasRef.current) {
        const exactFrame = currentScroll.current * (frames.length - 1);
        const frameA = Math.floor(exactFrame);
        const frameB = Math.min(frameA + 1, frames.length - 1);
        const blend = exactFrame - frameA; // 0.0 to 1.0 between frames

        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          // Fast path: if we're exactly on a frame (or very close), skip blending
          if (blend < 0.01 || frameA === frameB) {
            if (frameA !== lastDrawnFrame.current) {
              ctx.globalAlpha = 1;
              ctx.drawImage(frames[frameA], 0, 0);
              lastDrawnFrame.current = frameA;
            }
          } else {
            // Interpolate: draw base frame, then overlay next frame with proportional alpha
            ctx.globalAlpha = 1;
            ctx.drawImage(frames[frameA], 0, 0);
            ctx.globalAlpha = blend;
            ctx.drawImage(frames[frameB], 0, 0);
            ctx.globalAlpha = 1;
            lastDrawnFrame.current = -1; // Force redraw next tick since we're blending
          }
        }
      }

      // Update lock status UI
      if (lockStatusRef.current) {
        if (activeSnapRef.current !== null && Math.abs(targetScroll.current - activeSnapRef.current) < 0.01) {
          if (lockStatusRef.current.innerText !== 'CALIBRATED // LOCKED') {
            lockStatusRef.current.innerText = 'CALIBRATED // LOCKED';
            lockStatusRef.current.style.color = '#FF8A65';
            lockStatusRef.current.style.opacity = '1';
          }
        } else {
          if (lockStatusRef.current.innerText !== 'TRACKING // ACTIVE') {
            lockStatusRef.current.innerText = 'TRACKING // ACTIVE';
            lockStatusRef.current.style.color = '#111111';
            lockStatusRef.current.style.opacity = '0.4';
          }
        }
      }

      // Status text
      if (statusRef.current) {
        if (currentScroll.current < 0.01) {
          statusRef.current.innerText = "SCROLL DOWN";
        } else if (currentScroll.current > 0.99) {
          statusRef.current.innerText = "STANDBY";
        } else if (targetScroll.current > currentScroll.current + 0.001) {
          statusRef.current.innerText = "DISASSEMBLING";
        } else if (targetScroll.current < currentScroll.current - 0.001) {
          statusRef.current.innerText = "REASSEMBLING";
        }
      }

      // ── Text section animations ──
      textRefs.current.forEach((el, index) => {
        if (!el) return;
        const section = SECTIONS[index];
        const fadeMargin = 0.05;

        let opacity = 0;
        let translateY = 20;
        let translateX = 0;

        if (currentScroll.current >= section.start && currentScroll.current <= section.end) {
          const length = section.end - section.start;
          const progress = (currentScroll.current - section.start) / length;
          const relativeMargin = Math.min(fadeMargin / length, 0.5);

          if (progress < relativeMargin) { 
            const p = progress / relativeMargin;
            const easeP = 1 - Math.pow(1 - p, 3);
            opacity = p;
            translateY = 20 * (1 - easeP);
          } else if (progress > 1 - relativeMargin) { 
            const p = (1 - progress) / relativeMargin;
            opacity = p;
            translateY = -20 * (1 - p);
          } else { 
            opacity = 1;
            translateY = 0;
          }

          const direction = index % 2 === 0 ? -1 : 1;
          translateX = 30 * (0.5 - progress) * direction;
        }

        el.style.opacity = `${opacity}`;
        el.style.transform = `translate3d(${translateX}px, ${translateY}px, 0)`;
        el.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
      });

      // ── Specs animation ──
      specRefs.current.forEach((el, index) => {
        if (!el) return;
        const spec = SPECS[index];
        const scroll = currentScroll.current;

        let rawProgress = 0;
        if (scroll < spec.activationStart) {
          rawProgress = 0;
        } else if (scroll >= spec.activationStart && scroll <= spec.activationEnd) {
          rawProgress = (scroll - spec.activationStart) / (spec.activationEnd - spec.activationStart);
        } else {
          rawProgress = 1;
        }

        const easeProgress = 1 - Math.pow(1 - rawProgress, 3);
        const opacity = easeProgress;
        const translateY = 20 * (1 - easeProgress);
        const blur = 8 * (1 - easeProgress);
        const lineScale = easeProgress;

        el.style.opacity = `${opacity}`;
        el.style.transform = `translateY(${translateY}px)`;
        el.style.filter = `blur(${blur}px)`;

        const lineEl = el.querySelector('.spec-line') as HTMLDivElement;
        if (lineEl) {
          lineEl.style.transform = `scaleX(${lineScale})`;
          lineEl.style.transformOrigin = spec.alignClass.includes('items-end') ? 'right' : 'left';
        }
      });

      frameId = requestAnimationFrame(renderLoop);
    };
    
    frameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <div className="relative bg-[#f4f4f4] leading-relaxed text-[#111111] font-sans selection:bg-[#111111] selection:text-[#f4f4f4]">
      {/* Loading overlay */}
      {!isLoaded && (
        <div className="fixed inset-0 z-[100] bg-[#f4f4f4] flex flex-col items-center justify-center gap-6 transition-opacity duration-700">
          <div className="flex flex-col items-center gap-4">
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-[#111111] opacity-60">
              Extracting frames
            </p>
            <div className="w-48 h-[2px] bg-[#11111115] rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#111111] rounded-full transition-all duration-150 ease-out"
                style={{ width: `${loadProgress * 100}%` }}
              />
            </div>
            <p className="text-[9px] font-mono tracking-[0.2em] text-[#111111] opacity-30">
              {Math.round(loadProgress * 100)}% — {Math.round(loadProgress * TOTAL_FRAMES)}/{TOTAL_FRAMES}
            </p>
          </div>
        </div>
      )}

      {/* Grid Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.04] z-[3]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
      
      {/* Film Grain Texture */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.35] mix-blend-multiply z-[50]" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          transform: 'translateZ(0)', 
          willChange: 'transform' 
        }}
      ></div>

      <div className="relative min-h-[1000vh] w-full">
        <div className="sticky top-0 w-full h-screen overflow-hidden bg-[#f4f4f4]">
          
          {/* z-0 -> background */}
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_#ffffff_0%,_#f4f4f4_100%)] pointer-events-none"></div>

          {/* z-10 -> canvas (replaces video element) */}
          <div className="absolute inset-0 z-10 flex items-center justify-center p-12 md:p-32 lg:p-40 pointer-events-none">
            <canvas 
              ref={canvasRef}
              className="w-full h-full max-w-[550px] md:max-w-[700px] lg:max-w-[850px] object-contain mix-blend-multiply will-change-transform"
              style={{ imageRendering: 'auto' }}
            />
          </div>
          
          {/* z-20 -> ambient lighting overlays */}
          <div className="absolute inset-0 z-20 pointer-events-none bg-[radial-gradient(circle_at_center,_transparent_35%,_rgba(244,244,244,1)_100%)]"></div>

          {/* z-30 -> typography/spec overlays */}
          <div className="absolute inset-0 z-30 pointer-events-none">
            {SECTIONS.map((section, idx) => (
              <div 
                key={idx}
                ref={(el) => textRefs.current[idx] = el}
                className="absolute inset-0 pointer-events-none opacity-0 will-change-transform"
                style={{ transition: 'none' }}
              >
                {section.content}
              </div>
            ))}

            {/* Technical Specs Overlay System */}
            <div className="absolute inset-0 pointer-events-none w-full h-full hidden md:block overflow-hidden">
              {SPECS.map((spec, idx) => (
                <div 
                  key={spec.id}
                  ref={(el) => specRefs.current[idx] = el}
                  className={`${spec.containerClass} opacity-0 will-change-transform overflow-hidden`}
                  style={{ transition: 'none', maxWidth: 'clamp(140px, 20vw, 260px)' }}
                >
                  <div className={`flex flex-col gap-1.5 ${spec.alignClass} ${spec.textAlign}`}>
                    <div className={`spec-line w-8 md:w-12 lg:w-16 h-[1px] ${spec.lineColor} mb-2`} style={{ transform: 'scaleX(0)' }}></div>
                    <p className="text-[10px] md:text-[11px] lg:text-[13px] font-mono font-bold tracking-tighter uppercase text-[#111111] leading-tight truncate w-full">{spec.title}</p>
                    <p className="text-[10px] md:text-xs lg:text-sm font-serif opacity-70 leading-relaxed text-[#111111] line-clamp-3">{spec.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* z-40 -> UI indicators */}
          <div className="absolute inset-0 z-40 pointer-events-none">
            {/* Fixed UI Header */}
            <div className="absolute top-8 left-8 md:top-12 md:left-12 font-mono text-[10px] tracking-[0.2em] font-bold uppercase opacity-80 mix-blend-multiply">
              <span className="flex items-center gap-2">M_01 <span className="opacity-40">Hyper-Industrial / Rev. 04</span></span>
            </div>

            {/* System Status */}
            <div className="absolute top-8 right-8 md:top-12 md:right-12 font-mono text-[9px] tracking-[0.2em] font-bold uppercase mix-blend-multiply flex flex-col items-end">
              <span className="opacity-40 mb-1 text-[#111111]">SYSTEM STATE</span>
              <span ref={lockStatusRef} className="opacity-40 text-[#111111] transition-colors duration-300">TRACKING // ACTIVE</span>
            </div>

            {/* Right rail accents */}
            <div className="absolute top-1/2 right-4 md:right-12 -translate-y-1/2 flex-col gap-1 hidden md:flex">
              <div className="w-1 h-1 bg-[#111111]"></div>
              <div className="w-1 h-1 bg-[#111111] opacity-40"></div>
              <div className="w-1 h-1 bg-[#111111] opacity-20"></div>
              <div className="w-1 h-1 bg-[#111111] opacity-10"></div>
            </div>

            {/* Scroll Direction Indicator */}
            <div className="absolute bottom-8 right-8 md:bottom-12 md:right-12 font-mono text-[10px] tracking-[0.2em] font-bold uppercase opacity-60">
              <span ref={statusRef}>SCROLL DOWN</span>
            </div>

            {/* Author / GitHub Link */}
            <a 
              href="https://github.com/halfthew0rldaway" 
              target="_blank" 
              rel="noreferrer"
              className="absolute bottom-8 left-8 md:bottom-12 md:left-12 flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] font-bold uppercase opacity-60 hover:opacity-100 transition-opacity pointer-events-auto"
            >
              <Github className="w-4 h-4" />
              <span>made by bleu</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
