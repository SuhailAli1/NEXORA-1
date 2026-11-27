import { useEffect, useState } from "react";

export function InitialLoadingScreen({ onFinished }: { onFinished?: () => void }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState("INITIALIZING SECURE PROTOCOLS...");
  const [isDone, setIsDone] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const phases = [
      { at: 20, text: "CALIBRATING FORENSIC AUDIO PIPELINE..." },
      { at: 50, text: "LOADING ZERO-TRUST SECURITY ENCLAVE..." },
      { at: 80, text: "CONNECTING Nexora AI NEURAL MATRIX..." },
      { at: 98, text: "SYSTEM SECURED · NEXORA V3.0 ONLINE" },
    ];

    const startTime = performance.now();
    const duration = 1400; // 1.4s silky smooth initial boot

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth easeOutQuart curve
      const ease = 1 - Math.pow(1 - t, 4);
      const currentVal = Math.round(ease * 100);
      setProgress(currentVal);

      for (const p of phases) {
        if (currentVal >= p.at) {
          setPhase(p.text);
        }
      }

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        setTimeout(() => {
          setIsFadingOut(true);
          setTimeout(() => {
            setIsDone(true);
            onFinished?.();
          }, 450);
        }, 150);
      }
    };

    const anim = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(anim);
  }, [onFinished]);

  if (isDone) return null;

  return (
    <aside
      aria-label="Loading Nexora Security Engine"
      aria-busy={!isDone}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#05070E] text-white transition-all duration-500 ease-out ${isFadingOut ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
        }`}
    >
      {/* Ambient background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(550px,90vw)] h-[min(550px,90vw)] bg-blue-600/15 rounded-full blur-[140px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(350px,70vw)] h-[min(350px,70vw)] bg-indigo-500/10 rounded-full blur-[90px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-sm px-6 text-center">
        {/* Glowing Logo Emblem */}
        <div className="relative mb-7">
          {/* Outer rotating holographic ring */}
          <div className="absolute -inset-3 rounded-2xl border border-blue-500/20 border-t-blue-500 animate-spin [animation-duration:3s]" />
          <div className="absolute -inset-1.5 rounded-xl border border-white/10" />

          {/* Logo container */}
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-[#090D18] p-1.5 border border-white/20 shadow-[0_0_40px_rgba(37,99,235,0.45)]">
            <img
              src="/logo.jpg"
              alt="Nexora Brand Logo"
              className="h-full w-full object-cover object-center rounded-xl"
            />
            {/* Subtle radar scan sweep */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-400/0 via-blue-400/25 to-blue-400/0 translate-y-[-100%] animate-[scan_2s_ease-in-out_infinite]" />
          </div>

          {/* Status pill dot */}
          <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#05070E] p-0.5 border border-emerald-500/40">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </span>
        </div>

        {/* Brand name */}
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xl font-black tracking-tight text-white">Nexora</span>
          <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[8.5px] font-mono tracking-widest text-blue-400 border border-blue-500/30">
            AI DEFENSE
          </span>
        </div>
        <p className="text-[11px] text-white/50 tracking-wider font-mono uppercase mb-6">
          Digital Protection &amp; Scam Alert
        </p>

        {/* Sleek Progress Bar */}
        <div className="w-64">
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 transition-all duration-100 ease-out shadow-[0_0_12px_rgba(59,130,246,0.8)]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-white/60">
            <span className="truncate pr-2 text-left">{phase}</span>
            <span className="font-semibold text-blue-400">{progress}%</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          50% { transform: translateY(100%); }
          100% { transform: translateY(-100%); }
        }
      `}</style>
    </aside>
  );
}

/**
 * Top Laser Navigation Bar
 * Sweeps smoothly across the top during view or tab transitions
 */
export function TopNavigationLaser({ isNavigating }: { isNavigating: boolean }) {
  const [visible, setVisible] = useState(false);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (isNavigating) {
      setVisible(true);
      setWidth(25);
      const t1 = setTimeout(() => setWidth(75), 120);
      const t2 = setTimeout(() => setWidth(100), 280);
      const t3 = setTimeout(() => {
        setVisible(false);
        setWidth(0);
      }, 500);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
  }, [isNavigating]);

  if (!visible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9998] h-[2.5px] bg-transparent pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-blue-600 via-cyan-400 to-indigo-500 shadow-[0_0_14px_rgba(56,189,248,0.9)] transition-all duration-300 ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

