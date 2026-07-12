import { useEffect, useRef, useState } from "react";
import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";
import authorImage from "../../assets/Author_Image.png";
import zodiacBackground from "../../assets/Rotating Round Frame with Zodiac Signs_ Colorful Constellations on Starry Night Background_.gif";

/* ─── Ratna (gemstone) product images ─── */
import diamondImg from "../../assets/Diamond.png";
import gomedImg from "../../assets/Gomed.png";
import manikImg from "../../assets/Manik.png";
import moongaImg from "../../assets/Moonga.png";
import motiImg from "../../assets/Moti.png";
import neelamImg from "../../assets/Neelam.png";
import opalImg from "../../assets/Opal.png";
import pannaImg from "../../assets/Panna.png";
import pukhrajImg from "../../assets/Pukhraj.png";

/* ══════════════════════════════════════════════════════════════
   FONT HELPERS
══════════════════════════════════════════════════════════════ */
const HI = { fontFamily: "'Hind', sans-serif" };
const HI_SERIF = { fontFamily: "'Tiro Devanagari Hindi', serif" };
const CINZEL = { fontFamily: "Cinzel, serif" };

/* ══════════════════════════════════════════════════════════════
   SHARED COLOUR TOKENS
══════════════════════════════════════════════════════════════ */
const C = {
  lavender: "#B9AEF0",
  violet: "#6C4FE0",
  gold: "#E8D9A0",
  dim: "#6a5fa0",
  card: "#1e1542",
  bg0: "#130d2a",
  bg1: "#1A1335",
};

/* ══════════════════════════════════════════════════════════════
   BOOKING NAVIGATION HELPER — every CTA on the page routes here
══════════════════════════════════════════════════════════════ */
function scrollToBooking() {
  document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ══════════════════════════════════════════════════════════════
   PARALLAX HOOK — lightweight scroll-linked motion, no deps
══════════════════════════════════════════════════════════════ */

function useParallax<T extends HTMLElement = HTMLDivElement>(speed: number = 0.15) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const offset = (rect.top + rect.height / 2 - vh / 2) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [speed]);
  return ref;
}

/* ══════════════════════════════════════════════════════════════
   CENTERED SNAP-CAROUSEL HOOK — mobile "coverflow" style rows
   Used by Services / Zodiac signs / Moon phases / Pricing so an
   active item can sit centered with a peek of prev/next neighbours
   on either side, and keeps itself scrolled to the active item
   whenever it changes (tap OR programmatic rotation OR first mount).

   IMPORTANT: `activeKey` must be a stable identifier (a label, id, etc.)
   — NOT an array index. Every rail that uses this hook also renders a
   leading spacer element purely for centering math (sometimes always,
   sometimes only after the user interacts). That spacer occupies a real
   slot in `track.children`, which means the Nth *real* item is NOT
   `track.children[N]` — it's offset by however many spacer nodes precede
   it. The previous implementation indexed `track.children[activeIndex]`
   positionally, which silently grabbed the wrong element (often the
   spacer itself for the very first item, or a neighbouring item for
   everything else). That's what caused the active item to stay pinned/
   clipped at the container edge instead of animating to true center —
   worst at the boundaries (first/last item) where there's no neighbour
   to "absorb" the one-slot error. Looking the item up via a
   `data-rail-key` attribute sidesteps this entirely: it no longer matters
   how many spacer nodes exist or where, since we find the tagged element
   directly instead of counting positions.
══════════════════════════════════════════════════════════════ */
function useCenterSnapScroll(activeKey: string | number) {
  const trackRef = useRef<HTMLDivElement>(null);
  const hasCenteredOnce = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let raf1 = 0;
    let raf2 = 0;

    const center = () => {
      const item = track.querySelector<HTMLElement>(
        `[data-rail-key="${CSS.escape(String(activeKey))}"]`
      );
      if (!item) return;
      const targetLeft = item.offsetLeft - (track.clientWidth - item.clientWidth) / 2;
      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: hasCenteredOnce.current ? "smooth" : "auto",
      });
      hasCenteredOnce.current = true;
    };

    // Double rAF ensures the browser has completed a full layout pass
    // (widths/offsets are final) before we measure and scroll — fixes
    // the "first item is cut off on load" bug caused by measuring too early.
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(center);
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [activeKey]);

  return trackRef;
}

/* ══════════════════════════════════════════════════════════════
   EDGE-OR-CENTER SCROLL HOOK — used by rails that should NOT open
   centered by default (Zodiac signs, Daily Horoscope). Before the
   person has tapped anything, the row sits at its natural starting
   position (first item flush against the left edge, like a normal
   list you scroll rightward to explore) instead of floating in the
   middle of the viewport with empty space on either side. Once the
   person taps an item, it switches to centering that selection —
   same behaviour as useCenterSnapScroll from that point on.

   Same fix as above applies here: `activeKey` is a stable identifier
   (not an array index), and the target element is located via
   `data-rail-key` rather than `track.children[index]`, so the
   conditionally-rendered leading spacer (present only once `centered`
   is true) can never desync which element we measure and scroll to.
══════════════════════════════════════════════════════════════ */
function useEdgeOrCenterScroll(activeKey: string | number, centered: boolean) {
  const trackRef = useRef<HTMLDivElement>(null);
  const hasAnimatedOnce = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let raf1 = 0;
    let raf2 = 0;

    const scrollToPosition = () => {
      const item = track.querySelector<HTMLElement>(
        `[data-rail-key="${CSS.escape(String(activeKey))}"]`
      );
      if (!item) return;
      const targetLeft = centered
        ? item.offsetLeft - (track.clientWidth - item.clientWidth) / 2
        : item.offsetLeft; // flush against the left edge, list extends rightward
      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: hasAnimatedOnce.current ? "smooth" : "auto",
      });
      hasAnimatedOnce.current = true;
    };

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(scrollToPosition);
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [activeKey, centered]);

  return trackRef;
}

/* ══════════════════════════════════════════════════════════════
   PRIMITIVE ICONS — SVG line-art, consistent stroke style
══════════════════════════════════════════════════════════════ */

function StarGlyph({ size = 24, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} style={style}>
      <path d="M12 2 L12.8 10.5 L21 12 L12.8 13.5 L12 22 L11.2 13.5 L3 12 L11.2 10.5 Z" fill="currentColor" />
    </svg>
  );
}

function SunGlyph({ className = "" }: { className?: string }) {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const r1 = 14, r2 = i % 2 === 0 ? 20 : 18;
    return `M${16 + r1 * Math.cos(a)} ${16 + r1 * Math.sin(a)} L${16 + r2 * Math.cos(a)} ${16 + r2 * Math.sin(a)}`;
  });
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <circle cx="16" cy="16" r="8" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="4" fill="currentColor" opacity="0.3" />
      {rays.map((d, i) => (
        <path key={i} d={d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      ))}
    </svg>
  );
}

function CrystalBall({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden>
      <circle cx="40" cy="36" r="28" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
      <ellipse cx="40" cy="36" rx="28" ry="28" fill="currentColor" opacity="0.06" />
      <ellipse cx="32" cy="26" rx="8" ry="5" fill="currentColor" opacity="0.18" />
      <ellipse cx="50" cy="48" rx="5" ry="3" fill="currentColor" opacity="0.1" />
      {/* stand */}
      <path d="M28 64 L40 64 L52 64" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M32 64 C32 60 36 58 40 58 C44 58 48 60 48 64" stroke="currentColor" strokeWidth="1.5" />
      {/* inner glow lines */}
      <path d="M30 30 Q40 42 50 30" stroke="currentColor" strokeWidth="1" opacity="0.3" />
    </svg>
  );
}

function MoonCrescentIcon({ phase = 0, className = "", style }: { phase?: number; className?: string; style?: React.CSSProperties }) {
  const r = 10;
  const offsets = [10, 7, 4, 1, -2, -5, -8, -11];
  const ox = offsets[phase] ?? 0;
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={style} aria-hidden>
      {phase < 7 ? (
        <>
          <circle cx="12" cy="12" r={r} fill="currentColor" opacity="0.9" />
          {phase > 0 && phase < 7 && (
            <circle cx={12 + ox} cy="12" r={r} fill={C.bg0} />
          )}
        </>
      ) : (
        <circle cx="12" cy="12" r={r} fill="currentColor" opacity="0.9" />
      )}
    </svg>
  );
}

/* ─── Zodiac sign SVG paths (simplified glyph style) ─── */
const ZODIAC_PATHS: Record<string, string> = {
  mesha: "M8 18 C8 14 10 10 12 8 C14 10 16 14 16 18 M12 8 L12 4 M10 6 L12 4 L14 6",
  vrishabha: "M8 10 C8 6 16 6 16 10 C16 14 8 14 8 18 C8 20 16 20 16 18 M10 6 C10 4 14 4 14 6",
  mithuna: "M8 6 L8 18 M16 6 L16 18 M8 12 L16 12 M8 6 C10 8 14 8 16 6 M8 18 C10 16 14 16 16 18",
  karkat: "M7 10 C7 7 9 5 12 5 C15 5 17 7 17 10 M7 14 C7 17 9 19 12 19 C15 19 17 17 17 14 M9 10 C11 12 13 12 15 10 M9 14 C11 12 13 12 15 14",
  simha: "M8 8 C8 5 16 5 16 8 C16 12 12 14 12 18 M12 18 L12 20 M10 20 L14 20",
  kanya: "M8 8 L8 18 M8 8 C10 5 16 5 16 8 L16 14 C16 17 12 17 12 17 L12 14 M12 17 L14 20",
  tula: "M6 14 L18 14 M12 14 L12 8 M8 8 C8 5 16 5 16 8 M6 18 L10 14 M18 18 L14 14",
  vrischika: "M8 6 L8 14 C8 17 10 19 12 19 C14 19 16 17 16 14 L16 11 M16 11 L14 14 L18 12",
  dhanu: "M8 18 L16 6 M16 6 L12 6 M16 6 L16 10 M8 12 L16 12",
  makar: "M8 8 C8 5 12 5 12 8 L12 14 C12 18 16 20 18 18 M12 8 C12 6 16 6 16 8",
  kumbha: "M7 10 C9 8 11 12 12 10 C13 8 15 12 17 10 M7 15 C9 13 11 17 12 15 C13 13 15 17 17 15",
  meena: "M8 12 L16 12 M8 8 C10 8 10 16 8 16 M16 8 C14 8 14 16 16 16",
};

function ZodiacSignIcon({ sign, className = "" }: { sign: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d={ZODIAC_PATHS[sign] ?? ""} stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

/* ─── Ambient background decorations ─── */

function CloudOrnamentTR({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" className={className} aria-hidden>
      <ellipse cx="120" cy="80" rx="48" ry="30" fill="#6C4FE0" opacity="0.55" />
      <ellipse cx="100" cy="70" rx="35" ry="24" fill="#B9AEF0" opacity="0.22" />
      <ellipse cx="140" cy="65" rx="28" ry="20" fill="#6C4FE0" opacity="0.4" />
      <ellipse cx="110" cy="55" rx="22" ry="16" fill="#B9AEF0" opacity="0.18" />
      <ellipse cx="148" cy="90" rx="20" ry="14" fill="#2e2060" opacity="0.6" />
    </svg>
  );
}

function CloudOrnamentBL({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" className={className} aria-hidden>
      <ellipse cx="40" cy="40" rx="48" ry="30" fill="#6C4FE0" opacity="0.55" />
      <ellipse cx="60" cy="50" rx="35" ry="24" fill="#B9AEF0" opacity="0.22" />
      <ellipse cx="20" cy="55" rx="28" ry="20" fill="#6C4FE0" opacity="0.4" />
      <ellipse cx="50" cy="65" rx="22" ry="16" fill="#B9AEF0" opacity="0.18" />
      <ellipse cx="12" cy="30" rx="20" ry="14" fill="#2e2060" opacity="0.6" />
    </svg>
  );
}

function CloudOrnamentCorner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 70" fill="none" className={className} aria-hidden>
      <ellipse cx="65" cy="45" rx="32" ry="20" fill="#6C4FE0" opacity="0.5" />
      <ellipse cx="50" cy="35" rx="22" ry="16" fill="#B9AEF0" opacity="0.2" />
      <ellipse cx="78" cy="35" rx="18" ry="13" fill="#6C4FE0" opacity="0.38" />
    </svg>
  );
}

function ZodiacWheelBg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 300" fill="none" className={className} aria-hidden>
      <circle cx="150" cy="150" r="140" stroke="rgba(185,174,240,0.12)" strokeWidth="1" />
      <circle cx="150" cy="150" r="110" stroke="rgba(185,174,240,0.10)" strokeWidth="1" />
      <circle cx="150" cy="150" r="80"  stroke="rgba(185,174,240,0.08)" strokeWidth="1" />
      <circle cx="150" cy="150" r="50"  stroke="rgba(185,174,240,0.08)" strokeWidth="1" />
      {[0,30,60,90,120,150,180,210,240,270,300,330].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <line key={deg}
            x1={150 + 50 * Math.cos(rad)} y1={150 + 50 * Math.sin(rad)}
            x2={150 + 140 * Math.cos(rad)} y2={150 + 140 * Math.sin(rad)}
            stroke="rgba(185,174,240,0.1)" strokeWidth="0.75"
          />
        );
      })}
      {[0,30,60,90,120,150,180,210,240,270,300,330].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return <circle key={deg} cx={150 + 125 * Math.cos(rad)} cy={150 + 125 * Math.sin(rad)} r="2.5" fill="rgba(232,217,160,0.5)" />;
      })}
    </svg>
  );
}

/* Zodiac gif backdrop — mirrors left/right across alternating sections and
   drifts gently on scroll (parallax). Used ONLY by the four hero-weight
   sections (Hero, AstrologerProfile, RatnaSection, Testimonials) so the
   flip direction keeps alternating false → true → false → true across the
   page. Top/bottom edges are masked with a soft fade so the image blends
   into the next section instead of cutting off in a hard visible line. */
function ZodiacBgLayer({ flip = false, opacity = 0.25, dim, speed = 0.06 }: {
  flip?: boolean; opacity?: number; dim?: string; speed?: number;
}) {
  const ref = useParallax<HTMLDivElement>(speed);
  const fade = "linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)";
  return (
    <>
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
        <div
          ref={ref}
          className="absolute inset-[-12%] bg-cover bg-no-repeat"
          style={{
            backgroundImage: `url(${zodiacBackground})`,
            backgroundPosition: flip ? "right center" : "left center",
            transform: flip ? "scaleX(-1)" : undefined,
            opacity,
            WebkitMaskImage: fade,
            maskImage: fade,
          }}
        />
      </div>
      {dim && <div className="absolute inset-0 pointer-events-none" style={{ background: dim }} aria-hidden />}
    </>
  );
}

/* Generic scroll-parallax wrapper for decorative ornaments (clouds, wheels,
   planet glyphs) — lets background layers drift at different speeds than
   foreground content for a subtle sense of depth while scrolling. */
function ParallaxLayer({ speed = 0.08, className = "", children }: {
  speed?: number; className?: string; children: React.ReactNode;
}) {
  const ref = useParallax<HTMLDivElement>(speed);
  return <div ref={ref} className={className}>{children}</div>;
}

/* Soft blurred strip placed at the bottom of every section so the seam
   between sections reads as a gentle blur rather than a hard cut. */
function SectionTransition({ className = "" }: { className?: string }) {
  return (
    <div
      className={`absolute left-0 right-0 h-24 pointer-events-none ${className}`}
      style={{
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        background: "linear-gradient(to bottom, transparent, rgba(19,13,42,0.4))",
      }}
      aria-hidden
    />
  );
}

/* Big Dipper constellation bg */
function ConstellationBg({ className = "" }: { className?: string }) {
  const stars = [[20,60],[45,45],[70,50],[95,35],[130,45],[155,32],[175,55]];
  return (
    <svg viewBox="0 0 200 100" fill="none" className={className} aria-hidden>
      {stars.map(([x,y],i) => i < stars.length-1 && (
        <line key={i} x1={x} y1={y} x2={stars[i+1][0]} y2={stars[i+1][1]}
          stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
      ))}
      {stars.map(([x,y],i) => (
        <circle key={`s${i}`} cx={x} cy={y} r={i===4?2.5:1.8} fill="currentColor" />
      ))}
    </svg>
  );
}

/* Planet glyphs scattered bg */
function PlanetGlyphsBg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 200" fill="none" className={className} aria-hidden>
      {/* Mercury ☿ */}
      <text x="30" y="50" fontSize="22" fill="currentColor" opacity="0.25">☿</text>
      {/* Venus ♀ */}
      <text x="120" y="170" fontSize="22" fill="currentColor" opacity="0.2">♀</text>
      {/* Mars ♂ */}
      <text x="220" y="40" fontSize="22" fill="currentColor" opacity="0.22">♂</text>
      {/* Jupiter ♃ */}
      <text x="310" y="140" fontSize="22" fill="currentColor" opacity="0.18">♃</text>
      {/* Saturn ♄ */}
      <text x="360" y="60" fontSize="22" fill="currentColor" opacity="0.2">♄</text>
    </svg>
  );
}

/* Moon phase divider strip */
function MoonPhaseDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
      {Array.from({length:8},(_,i)=>(
        <MoonCrescentIcon key={i} phase={i} className="w-5 h-5 text-[#B9AEF0] opacity-50" />
      ))}
    </div>
  );
}

/* ─── Layout primitives ─── */

function ConstellationDivider() {
  return (
    <div className="flex items-center gap-4 my-2" aria-hidden>
      <div className="flex-1 border-t border-dashed" style={{ borderColor: "rgba(185,174,240,0.25)" }} />
      <StarGlyph size={14} className="text-[#E8D9A0] opacity-70" />
      <div className="w-6 border-t border-dashed"   style={{ borderColor: "rgba(185,174,240,0.25)" }} />
      <StarGlyph size={18} className="text-[#E8D9A0]" />
      <div className="w-6 border-t border-dashed"   style={{ borderColor: "rgba(185,174,240,0.25)" }} />
      <StarGlyph size={14} className="text-[#E8D9A0] opacity-70" />
      <div className="flex-1 border-t border-dashed" style={{ borderColor: "rgba(185,174,240,0.25)" }} />
    </div>
  );
}

function TarotCardBorder({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-3xl border p-1 ${className}`}
      style={{ borderColor: "rgba(185,174,240,0.35)", background: C.card }}>
      <div className="absolute inset-2 rounded-2xl border pointer-events-none"
        style={{ borderColor: "rgba(185,174,240,0.18)" }} />
      {children}
    </div>
  );
}

function StarCorners({ size = 14 }: { size?: number }) {
  return (
    <>
      {["top-0 left-0 -translate-x-1/2 -translate-y-1/2",
        "top-0 right-0 translate-x-1/2 -translate-y-1/2",
        "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
        "bottom-0 right-0 translate-x-1/2 translate-y-1/2",
      ].map((pos,i) => (
        <StarGlyph key={i} size={size} className={`absolute text-[#E8D9A0] ${pos}`} />
      ))}
    </>
  );
}

/* ─── Buttons ─── */

function PillButton({ children, onClick, size="md", variant="primary" }: {
  children: React.ReactNode; onClick?: ()=>void;
  size?: "sm"|"md"|"lg"; variant?: "primary"|"outline";
}) {
  const sz = { sm:"px-5 py-2 text-xs", md:"px-8 py-3 text-sm", lg:"px-10 py-4 text-base" };
  if (variant === "outline") {
    return (
      <button onClick={onClick}
        className={`${sz[size]} rounded-full border uppercase tracking-widest font-semibold transition-all duration-200 hover:bg-[#6C4FE0] hover:border-[#6C4FE0] hover:text-white`}
        style={{ ...CINZEL, borderColor:"rgba(185,174,240,0.6)", color:C.lavender, background:"transparent" }}>
        {children}
      </button>
    );
  }
  return (
    <button onClick={onClick}
      className={`${sz[size]} rounded-full uppercase tracking-widest font-semibold text-white transition-all duration-200`}
      style={{ ...CINZEL, background:C.violet, boxShadow:`0 0 24px rgba(108,79,224,0.55)` }}
      onMouseEnter={e=>{ const b=e.currentTarget; b.style.background="#5038c0"; b.style.boxShadow="0 0 36px rgba(108,79,224,0.8)"; }}
      onMouseLeave={e=>{ const b=e.currentTarget; b.style.background=C.violet; b.style.boxShadow="0 0 24px rgba(108,79,224,0.55)"; }}>
      {children}
    </button>
  );
}

/* ─── Section Heading ─── */

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-4 mb-2">
      <StarGlyph size={22} className="text-[#E8D9A0]" />
      <h2 className="text-2xl md:text-3xl tracking-wide text-white" style={HI_SERIF}>{children}</h2>
      <StarGlyph size={22} className="text-[#E8D9A0]" />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 1 — HERO
══════════════════════════════════════════════════════════════ */

function Hero() {
  return (
    <section className="relative overflow-hidden flex flex-col items-center justify-center text-center px-6 min-h-screen h-screen"
      >
      <ZodiacBgLayer flip={false} opacity={0.25} speed={0.1} />
      {[
        {top:"12%",left:"8%",size:10}, {top:"20%",right:"12%",size:7},
        {top:"60%",left:"15%",size:6}, {bottom:"18%",right:"8%",size:9}, {top:"40%",left:"5%",size:5},
      ].map((s,i) => (
        <StarGlyph key={i} size={s.size}
          className="absolute text-white opacity-60 animate-pulse pointer-events-none"
          style={{ top:s.top, left:s.left, right:(s as any).right, bottom:(s as any).bottom }} />
      ))}
      <div className="relative z-10 flex flex-col items-center gap-6 max-w-2xl">
        <p className="text-xs tracking-[0.4em] uppercase text-white/70" style={CINZEL}>
          ✦ &nbsp; वैदिक ज्योतिष एवं वास्तु परामर्श &nbsp; ✦
        </p>
        <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight"
          style={{ ...HI_SERIF, textShadow:"0 0 40px rgba(255,255,255,0.3)", fontWeight:700 }}>
          ज्योतिषाचार्य सुजीत मिश्रा के साथ मार्गदर्शन पाएँ
        </h1>
        <p className="text-lg text-white/85 font-light italic max-w-md" style={HI}>
          जन्म कुंडली, विवाह, वास्तु और धार्मिक अनुष्ठानों के लिए व्यक्तिगत परामर्श।
        </p>
        <PillButton size="lg" onClick={scrollToBooking}>परामर्श बुक करें</PillButton>
      </div>
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-70 animate-bounce pointer-events-none">
        <span className="text-[10px] tracking-[0.3em] uppercase text-white/70" style={CINZEL}>नीचे स्क्रॉल करें</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9 L12 15 L18 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 2 — WELCOME
══════════════════════════════════════════════════════════════ */

function Welcome() {
  return (
    <section className="relative overflow-hidden py-24 px-6" style={{ background: C.bg1 }}>
      <div className="max-w-xl mx-auto text-center relative z-10">
        <StarGlyph size={18} className="text-[#E8D9A0] mx-auto mb-5" />
        <p className="text-xs tracking-[0.45em] uppercase text-[#B9AEF0] mb-5" style={CINZEL}>
          सिद्ध ज्योतिष । सरल मार्गदर्शन
        </p>
        <h2 className="text-2xl md:text-3xl text-white mb-6" style={HI_SERIF}>
          जब सितारे उलझन में हों, स्पष्टता यहाँ से शुरू होती है।
        </h2>
        <p className="text-[#B9AEF0] leading-relaxed" style={HI}>
          वर्षों के अध्ययन और श्री लाल बहादुर शास्त्री नेशनल संस्कृत यूनिवर्सिटी, दिल्ली से प्राप्त शिक्षा के साथ, ज्योतिषाचार्य सुजीत मिश्रा जन्म कुंडली, विवाह और वास्तु से जुड़े जटिल प्रश्नों को स्पष्ट, व्यावहारिक मार्गदर्शन में बदलते हैं।
        </p>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 3 — ASTROLOGER PROFILE
══════════════════════════════════════════════════════════════ */

interface ProfileProps {
  name: string; title: string; bio: string;
  whyLabel: string;
  whyChoose: Array<{label:string; desc:string}>;
  imageUrl: string; imageAlt: string; mirror?: boolean;
}

function AstrologerProfile({ name, title, bio, whyLabel, whyChoose, imageUrl, imageAlt, mirror }: ProfileProps) {
  return (
    <section className="relative overflow-hidden py-10 px-6" style={{ background: C.bg0 }}>
      <ZodiacBgLayer flip={true} opacity={0.25} dim="rgba(19,13,42,0.7)" speed={0.08} />
      <div className="max-w-5xl mx-auto">
        <TarotCardBorder className="relative z-10">
          <div className={`flex flex-col md:flex-row ${mirror?"md:flex-row-reverse":""} gap-0`}>
            <div className="md:w-[280px] flex-shrink-0">
              <div className="relative overflow-hidden rounded-2xl m-4"
                style={{ border:"1px solid rgba(185,174,240,0.4)", boxShadow:"0 0 30px rgba(108,79,224,0.25)" }}>
                <ImageWithFallback src={imageUrl} alt={imageAlt}
                  className="w-full h-72 md:h-80 object-cover"
                  style={{ filter:"saturate(0.7) brightness(0.85)" }} />
                <div className="absolute bottom-0 left-0 right-0 py-2 text-center tracking-[0.3em] text-xs text-[#B9AEF0] uppercase"
                  style={{ ...CINZEL, background:"rgba(19,13,42,0.85)", borderTop:"1px solid rgba(185,174,240,0.3)" }}>
                  · &nbsp;{name}&nbsp; ·
                </div>
              </div>
            </div>
            <div className="flex-1 p-8 relative">
              <h2 className="text-4xl md:text-5xl text-white mb-1 tracking-wide" style={HI_SERIF}>{name}</h2>
              <p className="text-[#E8D9A0] text-xs tracking-widest uppercase mb-5" style={HI_SERIF}>{title}</p>
              <p className="text-[#B9AEF0] leading-relaxed mb-6" style={HI}>{bio}</p>
              <p className="text-white text-sm font-semibold mb-4 tracking-wide" style={HI}>{whyLabel}</p>
              <ul className="flex flex-col gap-3">
                {whyChoose.map(({label,desc}) => (
                  <li key={label} className="flex gap-2 items-start">
                    <StarGlyph size={10} className="text-[#E8D9A0] mt-1 flex-shrink-0" />
                    <p className="text-[#B9AEF0] text-sm leading-relaxed" style={HI}>
                      <strong className="text-white">{label}:</strong> {desc}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </TarotCardBorder>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 4 — SERVICES
══════════════════════════════════════════════════════════════ */

const services = [
  { label:"जन्म कुंडली", title:"जन्म कुंडली एवं जन्मपत्री निर्माण", desc:"सटीक जन्म विवरण के आधार पर संपूर्ण जन्म कुंडली विश्लेषण एवं जन्मपत्री निर्माण।" },
  { label:"कुंडली मिलान", title:"विवाह हेतु कुंडली मिलान", desc:"शुभ विवाह के लिए वर-वधू की कुंडली का गुण मिलान एवं मुहूर्त निर्धारण।" },
  { label:"वास्तु शास्त्र", title:"वास्तु दोष निवारण", desc:"गृह एवं व्यावसायिक स्थान के वास्तु दोष की पहचान एवं सरल उपाय।" },
  { label:"ग्रह शांति", title:"ग्रह दोष एवं काल सर्प दोष निवारण", desc:"पितृ दोष, काल सर्प दोष एवं मूल शांति हेतु प्रभावी ज्योतिषीय उपाय।" },
  { label:"पूजा-पाठ", title:"रुद्राभिषेक एवं धार्मिक अनुष्ठान", desc:"रुद्राभिषेक, सुंदरकाण्ड पाठ, यज्ञोपवीत, गृहारंभ एवं गृह प्रवेश जैसे धार्मिक अनुष्ठान।" },
  { label:"हस्त रेखा", title:"हस्त रेखा एवं प्रश्न कुंडली", desc:"हस्तरेखा शास्त्र द्वारा विश्लेषण एवं तत्काल प्रश्नों हेतु प्रश्न कुंडली पठन।" },
];

/* ─── Full service catalogue (capsules) — every ritual & astrology
   service the astrologer offers, rendered as compact pill tags on the
   left column of the Services section. ─── */
const serviceCapsules = [
  "पूजा-पाठ", "धार्मिक अनुष्ठान", "रुद्राभिषेक", "शुभ विवाह अनुष्ठान", "यज्ञोपवीत संस्कार",
  "गृह प्रवेश", "सुंदरकाण्ड पाठ", "मूल शांति", "ग्रह दोष शांति", "पितृ दोष शांति",
  "वास्तु दोष शांति", "कालसर्प दोष शांति", "जन्म कुंडली", "प्रश्न कुंडली", "जन्मपत्री निर्माण",
  "कुंडली मिलान", "हस्त रेखा पठन", "विवाह मुहूर्त", "व्यापार बाधा निवारण", "कोर्ट-कचहरी मार्गदर्शन",
  "वैवाहिक एवं संबंध परामर्श", "करियर एवं व्यवसाय मार्गदर्शन", "वास्तु परामर्श", "ज्योतिषीय उपाय",
];

const serviceHeroDetails: Record<string, { icon: string; title: string; desc: string }> = {
  "जन्म कुंडली": {
    icon: "✦",
    title: "जन्म कुंडली एवं जन्मपत्री निर्माण",
    desc: "सटीक जन्म विवरण के आधार पर संपूर्ण जन्म कुंडली विश्लेषण एवं जन्मपत्री निर्माण।",
  },
  "कुंडली मिलान": {
    icon: "💍",
    title: "विवाह हेतु कुंडली मिलान",
    desc: "शुभ विवाह के लिए वर-वधू की कुंडली का गुण मिलान एवं मुहूर्त निर्धारण।",
  },
  "वास्तु शास्त्र": {
    icon: "🏠",
    title: "वास्तु दोष निवारण",
    desc: "गृह एवं व्यावसायिक स्थान के वास्तु दोष की पहचान एवं सरल उपाय।",
  },
  "ग्रह शांति": {
    icon: "🪐",
    title: "ग्रह दोष एवं काल सर्प दोष निवारण",
    desc: "पितृ दोष, काल सर्प दोष एवं मूल शांति हेतु प्रभावी ज्योतिषीय उपाय।",
  },
  "पूजा-पाठ": {
    icon: "🕉",
    title: "रुद्राभिषेक एवं धार्मिक अनुष्ठान",
    desc: "रुद्राभिषेक, सुंदरकाण्ड पाठ, यज्ञोपवीत, गृहारंभ एवं गृह प्रवेश जैसे धार्मिक अनुष्ठान।",
  },
  "हस्त रेखा": {
    icon: "✋",
    title: "हस्त रेखा एवं प्रश्न कुंडली",
    desc: "हस्तरेखा शास्त्र द्वारा विश्लेषण एवं तत्काल प्रश्नों हेतु प्रश्न कुंडली पठन।",
  },
};

function ServiceCapsule({ label, index, active, onSelect }: { label:string; index:number; active:boolean; onSelect:(label:string)=>void }) {
  return (
    <button
      onClick={() => onSelect(label)}
      className="group flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5"
      style={{
        ...HI,
        color: active ? "#fff" : C.lavender,
        background: active ? "rgba(108,79,224,0.32)" : "rgba(108,79,224,0.12)",
        border: active ? "1px solid rgba(185,174,240,0.7)" : "1px solid rgba(185,174,240,0.3)",
        boxShadow: active ? "0 0 16px rgba(108,79,224,0.4)" : "none",
        animation: `capsuleFadeIn 0.5s ease-out both`,
        animationDelay: `${index * 0.05}s`,
      }}
      onMouseEnter={e=>{ if (active) return; const b=e.currentTarget; b.style.background="rgba(108,79,224,0.32)"; b.style.borderColor="rgba(185,174,240,0.6)"; b.style.color="#fff"; b.style.boxShadow="0 0 16px rgba(108,79,224,0.4)"; }}
      onMouseLeave={e=>{ if (active) return; const b=e.currentTarget; b.style.background="rgba(108,79,224,0.12)"; b.style.borderColor="rgba(185,174,240,0.3)"; b.style.color=C.lavender; b.style.boxShadow="none"; }}
    >
      <StarGlyph size={9} className="text-[#E8D9A0] flex-shrink-0 opacity-80 group-hover:opacity-100" />
      {label}
    </button>
  );
}

/* ─── Mobile-only centered capsule rail ───
   Single horizontal, snap-centered row: the active service sits in the
   middle of the viewport with a visible peek of the previous / next
   capsule on either side. Sits above the hero service card on mobile.

   The rail always tracks the current active capsule — whether that change
   comes from the auto-rotation timer in Services() or a manual tap — so it
   moves forward in lockstep with the hero service card instead of getting
   stuck. Because `selectedService` starts at serviceCapsules[0], the rail
   also naturally begins at the very first capsule on load.

   Each capsule is tagged with `data-rail-key={label}` so the centering
   hook can find the active element directly rather than relying on its
   position among `track.children` (which shifts by one once the leading
   spacer is in the DOM — see useCenterSnapScroll for details). */
function ServiceCapsuleRailMobile({ activeLabel, onSelect }: { activeLabel:string; onSelect:(label:string)=>void }) {
  const trackRef = useCenterSnapScroll(activeLabel);

  return (
    <div className="lg:hidden -mx-6 px-6 mb-6">
      <div
        ref={trackRef}
        className="flex items-center gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
        style={{ scrollPaddingLeft: "50%", scrollPaddingRight: "50%" }}
      >
        {/* leading spacer sized to half the track width so the FIRST
            capsule can reach true dead-center without being clipped
            by the container edge */}
        <div className="flex-shrink-0" style={{ width: "50%" }} aria-hidden />
        {serviceCapsules.map((label,i) => {
          const isActive = label === activeLabel;
          return (
            <div key={label} data-rail-key={label} className="flex-shrink-0 snap-center transition-all duration-300"
              style={{ opacity: isActive ? 1 : 0.5, transform: isActive ? "scale(1)" : "scale(0.92)" }}>
              <ServiceCapsule label={label} index={i} active={isActive} onSelect={onSelect} />
            </div>
          );
        })}
        {/* trailing spacer, same width, so the LAST capsule can also
            reach true dead-center */}
        <div className="flex-shrink-0" style={{ width: "50%" }} aria-hidden />
      </div>
    </div>
  );
}

/* Selected service hero card — reflects the capsule clicked on the left. */
function ServiceHeroCard({ selectedLabel }: { selectedLabel: string }) {
  const floatRef = useParallax<HTMLDivElement>(0.04);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(false);
    const swap = window.setTimeout(() => setVisible(true), 180);
    return () => window.clearTimeout(swap);
  }, [selectedLabel]);

  const current = serviceHeroDetails[selectedLabel] ?? {
    icon: "✦",
    title: selectedLabel,
    desc: "इस सेवा के लिए व्यक्तिगत परामर्श बुक करें।",
  };

  return (
    <div ref={floatRef} className="relative w-full">
      <TarotCardBorder className="relative overflow-hidden">
        <div className="relative flex flex-col items-center text-center p-8 md:p-10 min-h-[340px] justify-center rounded-2xl overflow-hidden"
          style={{ background:"linear-gradient(160deg,#2a1f5c 0%,#1e1542 100%)" }}>
          {/* ambient ring */}
          <div className="absolute w-64 h-64 rounded-full pointer-events-none opacity-40"
            style={{
              border: "1px dashed rgba(185,174,240,0.35)",
              animation: "spinSlow 40s linear infinite",
            }} aria-hidden />
          <div className="absolute w-44 h-44 rounded-full blur-3xl opacity-30 pointer-events-none"
            style={{ background: C.violet }} aria-hidden />

          <div
            className="relative z-10 flex flex-col items-center gap-4 transition-all duration-300"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0) scale(1)" : "translateY(10px) scale(0.98)",
            }}
          >
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
              style={{ border:"1px solid rgba(185,174,240,0.4)", background:"rgba(108,79,224,0.2)", boxShadow:"0 0 24px rgba(108,79,224,0.4)" }}>
              {current.icon}
            </div>
            <p className="text-[#E8D9A0] text-xs tracking-[0.35em] uppercase" style={CINZEL}>चयनित सेवा</p>
            <h3 className="text-xl md:text-2xl text-white" style={HI_SERIF}>{current.title}</h3>
            <p className="text-[#B9AEF0] text-sm leading-relaxed max-w-xs" style={HI}>{current.desc}</p>
          </div>

          <div className="relative z-10 mt-6">
            <PillButton size="sm" onClick={scrollToBooking}>अभी परामर्श लें</PillButton>
          </div>
        </div>
      </TarotCardBorder>
    </div>
  );
}

function ServiceCard({ label, title, desc }: {label:string; title:string; desc:string}) {
  return (
    <TarotCardBorder className="flex flex-col h-full transition-all duration-300 hover:-translate-y-1">
      <div className="flex flex-col h-full rounded-2xl overflow-hidden"
        style={{ background:"linear-gradient(160deg,#231a4a 0%,#1e1542 100%)" }}>
        <div className="relative h-20 overflow-hidden flex-shrink-0">
          <CloudOrnamentCorner className="absolute top-0 right-0 w-24 h-16 opacity-70" />
          <CloudOrnamentBL   className="absolute bottom-0 left-0 w-20 h-14 opacity-40" />
        </div>
        <div className="flex-1 px-6 pb-4">
          <h3 className="text-lg text-white mb-3" style={HI}>{title}</h3>
          <p  className="text-[#B9AEF0] text-sm leading-relaxed" style={HI}>{desc}</p>
        </div>
        <div className="px-6 pb-6 flex flex-col items-center gap-3">
          <div className="w-full text-center text-xs tracking-[0.35em] text-[#B9AEF0] py-2"
            style={{ ...HI, borderTop:"1px solid rgba(185,174,240,0.25)", borderBottom:"1px solid rgba(185,174,240,0.25)" }}>
            · &nbsp;{label}&nbsp; ·
          </div>
          <PillButton size="sm" onClick={scrollToBooking}>सत्र बुक करें</PillButton>
        </div>
      </div>
    </TarotCardBorder>
  );
}

function Services() {
  const [selectedService, setSelectedService] = useState(serviceCapsules[0]);

  useEffect(() => {
    const cycle = window.setInterval(() => {
      setSelectedService(current => {
        const currentIndex = serviceCapsules.indexOf(current);
        const nextIndex = (currentIndex + 1) % serviceCapsules.length;
        return serviceCapsules[nextIndex];
      });
    }, 3200);

    return () => window.clearInterval(cycle);
  }, []);

  return (
    <section className="py-20 px-6 relative overflow-hidden" style={{ background: C.bg1 }}>
      <style>{`
        @keyframes capsuleFadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spinSlow { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
        .no-scrollbar::-webkit-scrollbar { display:none; }
        .no-scrollbar { -ms-overflow-style:none; scrollbar-width:none; }
      `}</style>
      {/* ambient planet glyphs */}
      <ParallaxLayer speed={0.04} className="absolute inset-0 w-full h-full pointer-events-none">
        <PlanetGlyphsBg className="w-full h-full text-[#B9AEF0] opacity-60" />
      </ParallaxLayer>
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>सेवाएँ</SectionHeading></div>
        <ConstellationDivider />
        <p className="text-center text-[#B9AEF0] max-w-2xl mx-auto mt-4 mb-2 leading-relaxed" style={HI}>
          ज्योतिष, वास्तु एवं धार्मिक अनुष्ठानों से जुड़ी संपूर्ण सेवाएँ — एक ही स्थान पर, आपकी आवश्यकता के अनुरूप।
        </p>

        {/* Mobile: single centered snap-carousel of capsules sits above the hero card */}
        <div className="mt-10">
          <ServiceCapsuleRailMobile activeLabel={selectedService} onSelect={setSelectedService} />
          <div className="lg:hidden">
            <ServiceHeroCard selectedLabel={selectedService} />
          </div>
        </div>

        {/* Desktop / tablet: original two-column layout */}
        <div className="hidden lg:grid mt-2 grid-cols-[1.1fr_1fr] gap-12 items-center">
          {/* Left — full catalogue as capsules */}
          <div className="flex flex-wrap gap-2.5 justify-start">
            {serviceCapsules.map((label,i) => (
              <ServiceCapsule
                key={label}
                label={label}
                index={i}
                active={selectedService === label}
                onSelect={setSelectedService}
              />
            ))}
          </div>

          {/* Right — rotating animated hero card */}
          <ServiceHeroCard selectedLabel={selectedService} />
        </div>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 4B — RATNA (GEMSTONE) STORE  (NEW)
══════════════════════════════════════════════════════════════ */

const ratnas = [
  { id:"heera",   name:"हीरा",    planet:"शुक्र",     symbol:"♀", img:diamondImg, glow:"#cfe3ff", benefit:"वैभव, आकर्षण एवं दांपत्य सामंजस्य के लिए।" },
  { id:"moti",    name:"मोती",    planet:"चंद्रमा",   symbol:"☾", img:motiImg,    glow:"#f2ecd8", benefit:"मानसिक शांति एवं भावनात्मक संतुलन के लिए।" },
  { id:"manik",   name:"माणिक्य", planet:"सूर्य",      symbol:"☉", img:manikImg,   glow:"#ff4d5e", benefit:"आत्मविश्वास, यश एवं नेतृत्व क्षमता के लिए।" },
  { id:"panna",   name:"पन्ना",    planet:"बुध",       symbol:"☿", img:pannaImg,   glow:"#22d17a", benefit:"बुद्धि, वाणी कौशल एवं व्यापार उन्नति के लिए।" },
  { id:"pukhraj", name:"पुखराज",  planet:"बृहस्पति",  symbol:"♃", img:pukhrajImg, glow:"#ffd23f", benefit:"ज्ञान, समृद्धि एवं वैवाहिक सुख के लिए।" },
  { id:"neelam",  name:"नीलम",    planet:"शनि",       symbol:"♄", img:neelamImg,  glow:"#3d6bff", benefit:"अनुशासन, करियर उन्नति एवं बाधा निवारण के लिए।" },
  { id:"moonga",  name:"मूंगा",   planet:"मंगल",      symbol:"♂", img:moongaImg,  glow:"#ff5a36", benefit:"साहस, शक्ति एवं भूमि-संपत्ति लाभ के लिए।" },
  { id:"gomed",   name:"गोमेद",   planet:"राहु",      symbol:"☊", img:gomedImg,   glow:"#e08a1f", benefit:"राहु दोष निवारण एवं अकस्मात लाभ के लिए।" },
  { id:"opal",    name:"ओपल",    planet:"केतु (उपरत्न)", symbol:"☋", img:opalImg,    glow:"#bcdfff", benefit:"अंतर्ज्ञान, रचनात्मकता एवं आध्यात्मिक जागृति के लिए।" },
];

function RatnaCard({ name, planet, symbol, img, glow, benefit, index }: {
  name:string; planet:string; symbol:string; img:string; glow:string; benefit:string; index:number;
}) {
  const floatRef = useParallax<HTMLDivElement>(index % 2 === 0 ? 0.035 : -0.035);
  return (
    <TarotCardBorder className="group relative overflow-hidden transition-all duration-300 hover:-translate-y-1 h-full">
      <div className="flex flex-col items-center text-center p-6 rounded-2xl relative overflow-hidden h-full"
        style={{ background:"linear-gradient(160deg,#231a4a 0%,#1e1542 100%)" }}>
        {/* colour-matched glow so cut-out / transparent gem PNGs sit naturally on the card */}
        <div className="absolute inset-0 pointer-events-none opacity-70 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background:`radial-gradient(circle at 50% 30%, ${glow}4d 0%, transparent 65%)` }} aria-hidden />
        <div ref={floatRef} className="relative w-full h-44 flex items-center justify-center mb-4">
          <div className="absolute w-36 h-36 rounded-full blur-2xl opacity-50" style={{ background:glow }} aria-hidden />
          <ImageWithFallback src={img} alt={`${name} रत्न`}
            className="relative w-40 h-40 object-contain transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105"
            style={{ filter:"drop-shadow(0 10px 20px rgba(0,0,0,0.5))" }} />
        </div>
        <div className="flex items-center gap-2 mb-1 relative z-10">
          <span style={{ color:C.gold }}>{symbol}</span>
          <h3 className="text-lg text-white" style={HI_SERIF}>{name}</h3>
        </div>
        <p className="text-[#E8D9A0] text-[10px] tracking-[0.25em] uppercase mb-3 relative z-10" style={CINZEL}>{planet} रत्न</p>
        <p className="text-[#B9AEF0] text-xs leading-relaxed mb-5 relative z-10">{benefit}</p>
        <div className="relative z-10 mt-auto">
          <PillButton size="sm" variant="outline" onClick={scrollToBooking}>परामर्श लें</PillButton>
        </div>
      </div>
    </TarotCardBorder>
  );
}

function RatnaSection() {
  return (
    <section className="relative overflow-hidden py-20 px-6" style={{ background: C.bg0 }}>
      <style>{`
        .ratna-scroll::-webkit-scrollbar { height: 6px; }
        .ratna-scroll::-webkit-scrollbar-thumb { background: rgba(185,174,240,0.35); border-radius: 999px; }
        .ratna-scroll::-webkit-scrollbar-thumb:hover { background: rgba(185,174,240,0.55); }
        .ratna-scroll::-webkit-scrollbar-track { background: transparent; }
      `}</style>
      <ZodiacBgLayer flip={false} opacity={0.22} dim="rgba(19,13,42,0.72)" speed={0.09} />
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>प्रामाणिक नवरत्न</SectionHeading></div>
        <ConstellationDivider />
        <p className="text-center text-[#B9AEF0] max-w-2xl mx-auto mt-4 mb-2 leading-relaxed" style={HI}>
          ग्रहों की स्थिति के अनुसार प्रमाणित एवं ऊर्जान्वित रत्न — प्रत्येक पत्थर आपकी जन्म कुंडली के अनुरूप सुझाया जाता है।
        </p>
        <div className="mt-12 -mx-6 px-6 sm:mx-0 sm:px-0">
          <div className="ratna-scroll flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
            style={{ scrollbarWidth:"thin", scrollbarColor:"rgba(185,174,240,0.35) transparent" }}>
            {ratnas.map((r,i) => (
              <div key={r.id} className="flex-shrink-0 w-60 snap-start">
                <RatnaCard {...r} index={i} />
              </div>
            ))}
          </div>
          <p className="text-center text-[#6a5fa0] text-[11px] mt-2 sm:hidden" style={HI}>
            ← सभी नवरत्न देखने के लिए स्वाइप करें →
          </p>
        </div>
        <div className="flex justify-center mt-10">
          <PillButton size="md" onClick={scrollToBooking}>अपनी कुंडली अनुसार रत्न सुझाव लें</PillButton>
        </div>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 5 — HOW IT WORKS
   Reframed as a short journey narrative ("आपकी यात्रा") rather than a bare
   4-box grid — an intro line sets stakes, a connecting path ties the
   steps together, and it closes on a direct CTA into booking.
══════════════════════════════════════════════════════════════ */

const steps = [
  { icon:"✦", label:"सेवा चुनें", desc:"जन्म कुंडली, कुंडली मिलान, वास्तु या पूजा-पाठ — अपनी आवश्यकता के अनुसार सही सेवा चुनें।" },
  { icon:"☽", label:"विवरण साझा करें", desc:"जन्म तिथि, समय व स्थान भेजें, ताकि विश्लेषण सटीक व व्यक्तिगत हो।" },
  { icon:"◈", label:"बुक करें", desc:"कुछ ही मिनटों में बुकिंग पूरी करें और सुविधाजनक समय तय करें।" },
  { icon:"✉", label:"मार्गदर्शन पाएँ", desc:"निर्धारित समय पर सीधा, स्पष्ट और व्यावहारिक ज्योतिषीय परामर्श प्राप्त करें।" },
];

function HowItWorks() {
  return (
    <section className="relative overflow-hidden py-20 px-6" style={{ background: C.bg0 }}>
      {/* moon phase strip background */}
      <MoonPhaseDivider className="absolute top-6 left-0 right-0 pointer-events-none opacity-30 scale-150" />
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>आपकी यात्रा यहाँ से शुरू होती है</SectionHeading></div>
        <ConstellationDivider />
        <p className="text-center text-[#B9AEF0] max-w-xl mx-auto mt-4 leading-relaxed" style={HI}>
          उलझन से स्पष्टता तक केवल चार सरल कदम — बिना किसी जटिलता के, पूरी तरह आपकी गति से।
        </p>

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          <div className="hidden lg:block absolute top-8 left-[12.5%] right-[12.5%] h-px"
            style={{ background:"repeating-linear-gradient(to right,rgba(185,174,240,0.35) 0,rgba(185,174,240,0.35) 6px,transparent 6px,transparent 14px)" }} />
          {steps.map((step,i) => (
            <div key={i} className="flex flex-col items-center text-center relative z-10">
              <div className="relative mb-5">
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl"
                  style={{ border:"1px solid rgba(185,174,240,0.4)", background:"rgba(108,79,224,0.15)",
                    boxShadow:"0 0 18px rgba(108,79,224,0.3)", ...CINZEL, color:C.gold }}>
                  {step.icon}
                </div>
                <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-[10px] text-white"
                  style={{ background:C.violet, ...CINZEL, boxShadow:"0 0 10px rgba(108,79,224,0.6)" }}>
                  {i+1}
                </span>
              </div>
              <p className="text-sm font-semibold text-white mb-2" style={HI}>{step.label}</p>
              <p className="text-[#B9AEF0] text-xs leading-relaxed" style={HI}>{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-center mt-14">
          <PillButton size="md" onClick={scrollToBooking}>अभी अपनी यात्रा शुरू करें</PillButton>
        </div>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 6 — YOUR ZODIAC SIGN  (NEW)
   Adds a narrative hook before the grid, a fuller reveal card, and a
   direct CTA nudging from "general sign info" to a personal reading.
   Mobile: single centered snap-carousel row (same rail concept as
   Services), with the active sign centered and neighbours peeking in.
══════════════════════════════════════════════════════════════ */

const zodiacSigns = [
  { key:"mesha",    name:"मेष",     date:"21 मार्च – 19 अप्रैल",   blurb:"साहसी, ऊर्जावान और आत्मनिर्भर। आप नेतृत्व करने के लिए जन्मे हैं।" },
  { key:"vrishabha",name:"वृषभ",    date:"20 अप्रैल – 20 मई",      blurb:"स्थिर, संवेदनशील और विश्वसनीय। सौंदर्य और आराम आपको पोषित करते हैं।" },
  { key:"mithuna",  name:"मिथुन",   date:"21 मई – 20 जून",         blurb:"जिज्ञासु, बुद्धिमान और अनुकूलनीय। आप हर बातचीत में जीवन लाते हैं।" },
  { key:"karkat",   name:"कर्क",    date:"21 जून – 22 जुलाई",      blurb:"सहज, पोषणशील और गहरे भावनात्मक। आप घर और हृदय के रक्षक हैं।" },
  { key:"simha",    name:"सिंह",    date:"23 जुलाई – 22 अगस्त",   blurb:"रचनात्मक, उदार और करिश्माई। आप जहाँ भी जाते हैं वहाँ प्रकाश लाते हैं।" },
  { key:"kanya",    name:"कन्या",   date:"23 अगस्त – 22 सितंबर",  blurb:"विश्लेषणात्मक, व्यावहारिक और सेवा-उन्मुख। विस्तार में आपकी महारत है।" },
  { key:"tula",     name:"तुला",    date:"23 सितंबर – 22 अक्टूबर", blurb:"संतुलित, राजनयिक और सौंदर्यप्रिय। आप सद्भाव और न्याय के दूत हैं।" },
  { key:"vrischika",name:"वृश्चिक", date:"23 अक्टूबर – 21 नवंबर", blurb:"तीव्र, रहस्यमय और परिवर्तनकारी। आप सतह के नीचे की सच्चाई देखते हैं।" },
  { key:"dhanu",    name:"धनु",    date:"22 नवंबर – 21 दिसंबर",  blurb:"आशावादी, स्वतंत्र और दार्शनिक। आप जीवन को एक महाकाव्य साहसिक कार्य मानते हैं।" },
  { key:"makar",    name:"मकर",    date:"22 दिसंबर – 19 जनवरी",  blurb:"अनुशासित, महत्वाकांक्षी और जिम्मेदार। आप पहाड़ों को धैर्य से चढ़ते हैं।" },
  { key:"kumbha",   name:"कुंभ",   date:"20 जनवरी – 18 फरवरी",   blurb:"मौलिक, मानवतावादी और दूरदर्शी। आप भविष्य के विचारों में रहते हैं।" },
  { key:"meena",    name:"मीन",    date:"19 फरवरी – 20 मार्च",    blurb:"सहानुभूतिशील, कलात्मक और आध्यात्मिक। आप सपनों और वास्तविकता के बीच रहते हैं।" },
];

function ZodiacSignButton({ z, isActive, onClick }: { z:typeof zodiacSigns[number]; isActive:boolean; onClick:()=>void }) {
  return (
    <button onClick={onClick}
      className="flex flex-col items-center gap-1.5 group"
      aria-label={z.name}>
      <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200"
        style={{
          border: isActive ? `2px solid ${C.violet}` : "1px solid rgba(185,174,240,0.35)",
          background: isActive ? "rgba(108,79,224,0.3)" : "rgba(108,79,224,0.1)",
          boxShadow: isActive ? `0 0 20px rgba(108,79,224,0.5)` : "none",
          color: isActive ? "#fff" : C.lavender,
        }}>
        <ZodiacSignIcon sign={z.key} className="w-6 h-6" />
      </div>
      <span className="text-[10px] text-[#B9AEF0] leading-tight text-center" style={HI}>{z.name}</span>
    </button>
  );
}

function ZodiacSignsSection() {
  const [active, setActive] = useState<string|null>(null);
  const activeSign = zodiacSigns.find(z=>z.key===active);
  // Before a sign is tapped, the rail sits at its natural starting position
  // (first sign flush at the left edge) rather than centered with empty
  // space on either side. Once the user taps a sign, it centers that pick.
  // The key passed to the hook is the sign's own key (not an array index)
  // so the centering lookup is immune to the leading spacer that only
  // exists once `active !== null` — see useEdgeOrCenterScroll for why.
  const trackRef = useEdgeOrCenterScroll(active ?? zodiacSigns[0].key, active !== null);

  return (
    <section className="relative overflow-hidden py-20 px-6" style={{ background: C.bg1 }}>
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>आपकी राशि क्या कहती है?</SectionHeading></div>
        <ConstellationDivider />
        <p className="text-center text-[#B9AEF0] max-w-xl mx-auto mt-4 mb-2 leading-relaxed" style={HI}>
          अपनी राशि पर टैप करें और एक झलक पाएँ — यह तो बस शुरुआत है, आपकी संपूर्ण जन्म कुंडली इससे कहीं अधिक गहराई से बताती है।
        </p>

        {/* Mobile: starts flush-left, centers the tapped sign thereafter */}
        <div className="sm:hidden mt-10 -mx-6 px-6">
          <div
            ref={trackRef}
            className="flex items-center gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
            style={{ scrollPaddingLeft: active !== null ? "50%" : "0%", scrollPaddingRight: "50%" }}
          >
            {active !== null && <div className="flex-shrink-0" style={{ width: "50%" }} aria-hidden />}
            {zodiacSigns.map(z => {
              const isActive = active === z.key;
              return (
                <div key={z.key} data-rail-key={z.key} className={`flex-shrink-0 transition-all duration-300 ${active !== null ? "snap-center" : "snap-start"}`}
                  style={{ opacity: isActive ? 1 : 0.55, transform: isActive ? "scale(1.08)" : "scale(0.9)" }}>
                  <ZodiacSignButton z={z} isActive={isActive} onClick={()=>setActive(isActive?null:z.key)} />
                </div>
              );
            })}
            <div className="flex-shrink-0" style={{ width: active !== null ? "50%" : "6vw" }} aria-hidden />
          </div>
        </div>

        {/* Tablet / desktop: full grid */}
        <div className="hidden sm:grid mt-10 sm:grid-cols-6 md:grid-cols-12 gap-3">
          {zodiacSigns.map(z => (
            <ZodiacSignButton key={z.key} z={z} isActive={active===z.key} onClick={()=>setActive(active===z.key?null:z.key)} />
          ))}
        </div>

        {activeSign ? (
          <div className="mt-8 relative p-6 md:p-8 rounded-2xl border text-center"
            style={{ borderColor:"rgba(185,174,240,0.4)", background:"rgba(30,21,66,0.8)" }}>
            <StarCorners size={12} />
            <p className="text-[#E8D9A0] text-xs tracking-widest mb-2" style={CINZEL}>{activeSign.date}</p>
            <h3 className="text-2xl text-white mb-3" style={HI}>{activeSign.name}</h3>
            <p className="text-[#B9AEF0] leading-relaxed max-w-md mx-auto mb-6" style={HI}>{activeSign.blurb}</p>
            <p className="text-[#6a5fa0] text-xs max-w-md mx-auto mb-5" style={HI}>
              यह केवल आपकी सूर्य राशि की सामान्य झलक है। आपका ग्रह, नक्षत्र व दशा विश्लेषण पूरी तरह अलग कहानी कहते हैं।
            </p>
            <PillButton size="sm" onClick={scrollToBooking}>अपनी संपूर्ण कुंडली जानें</PillButton>
          </div>
        ) : (
          <div className="mt-8 text-center">
            <p className="text-[#6a5fa0] text-xs" style={HI}>ऊपर अपनी राशि चुनें और एक झलक पाएँ ↑</p>
          </div>
        )}
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 7 — DAILY HOROSCOPE  (NEW)
   Two-column storytelling layout: a framing note on the left about why a
   daily reading is only the surface, the interactive horoscope card on
   the right, closing with a CTA into a personalised session.
══════════════════════════════════════════════════════════════ */

const horoscopes: Record<string, string> = {
  mesha:    "आज मंगल आपकी ऊर्जा को बढ़ावा देता है। नई पहल शुरू करने का यह उत्तम समय है। किसी पुराने रिश्ते से एक अप्रत्याशित संदेश आ सकता है।",
  vrishabha:"शुक्र आज आपके घर को शासित करता है — घर में सुंदरता और शांति लाएँ। वित्तीय निर्णयों में जल्दबाजी न करें।",
  mithuna:  "बुध आपकी बुद्धि को तेज करता है। आज लिखने, बोलने और विचार साझा करने के लिए आदर्श दिन है।",
  karkat:   "चंद्रमा आपको अपने अंतर्मन से जोड़ता है। परिवार के साथ समय बिताएँ और अपनी भावनाओं का सम्मान करें।",
  simha:    "सूर्य आपकी रचनात्मकता को चमकाता है। आज मंच पर कदम रखें — आपकी प्रतिभा को देखा जाना चाहिए।",
  kanya:    "विस्तार पर आपका ध्यान आज फल देता है। स्वास्थ्य दिनचर्या और कार्यस्थल की संरचना पर ध्यान दें।",
  tula:     "संबंध आज केंद्र में हैं। एक महत्वपूर्ण बातचीत स्पष्टता लाएगी — खुले दिल से सुनें।",
  vrischika:"गहरे परिवर्तन की ऊर्जा है। जो पुराना है उसे जाने दें और नए रूपांतरण का स्वागत करें।",
  dhanu:    "बृहस्पति आपकी दृष्टि को विस्तृत करता है। यात्रा, अध्ययन या किसी बड़े सपने की दिशा में कदम बढ़ाएँ।",
  makar:    "शनि आपकी मेहनत को पुरस्कृत करता है। दीर्घकालिक लक्ष्यों पर ध्यान केंद्रित करें — धैर्य फलदायी है।",
  kumbha:   "नवाचार की लहर चल रही है। किसी अनोखे विचार को क्रियान्वित करने का समय आ गया है।",
  meena:    "आपकी कल्पनाशक्ति आज अपने चरम पर है। कला, ध्यान या आध्यात्मिक अभ्यास में डूब जाएँ।",
};

function DailyHoroscope() {
  const [selected, setSelected] = useState("mesha");
  // `selected` defaults to "mesha" (not null), so we track interaction
  // separately: until the user actually taps a sign, the rail starts flush
  // at the left edge instead of opening centered on the default pick.
  const [hasInteracted, setHasInteracted] = useState(false);
  const sign = zodiacSigns.find(z=>z.key===selected)!;
  const today = new Date().toLocaleDateString("hi-IN",{weekday:"long",day:"numeric",month:"long"});
  // Pass the sign's key directly (not an array index) — see
  // useEdgeOrCenterScroll for why positional indexing breaks once the
  // leading spacer is present.
  const trackRef = useEdgeOrCenterScroll(selected, hasInteracted);
  function handleSelect(key: string) {
    setHasInteracted(true);
    setSelected(key);
  }
  return (
    <section className="relative overflow-hidden py-20 px-6" style={{ background: C.bg0 }}>
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>दैनिक राशिफल</SectionHeading></div>
        <ConstellationDivider />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-10 items-center">
          {/* Framing narrative */}
          <div className="text-center lg:text-left">
            <p className="text-[#E8D9A0] text-xs tracking-widest uppercase mb-3" style={CINZEL}>हर दिन एक संकेत</p>
            <h3 className="text-2xl text-white mb-4" style={HI_SERIF}>
              सितारे रोज़ एक इशारा देते हैं — <br className="hidden lg:block" />असली जवाब आपकी कुंडली में है।
            </h3>
            <p className="text-[#B9AEF0] leading-relaxed" style={HI}>
              दैनिक राशिफल एक सामान्य दिशा दिखाता है, जो हर राशि के लाखों लोगों के लिए समान होता है। आपके जीवन के सटीक प्रश्नों — करियर, विवाह, वित्त — के उत्तर के लिए आपकी अपनी जन्म कुंडली चाहिए।
            </p>
            <div className="mt-6 hidden lg:block">
              <PillButton size="sm" onClick={scrollToBooking}>व्यक्तिगत परामर्श बुक करें</PillButton>
            </div>
          </div>

          {/* Interactive card */}
          <div>
            {/* Mobile: single centered snap-carousel row of sign chips */}
            <div className="sm:hidden mb-6 -mx-6 px-6">
              <div
                ref={trackRef}
                className="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
                style={{ scrollPaddingLeft: hasInteracted ? "50%" : "0%", scrollPaddingRight: "50%" }}
              >
                {hasInteracted && <div className="flex-shrink-0" style={{ width: "50%" }} aria-hidden />}
                {zodiacSigns.map(z=>{
                  const isActive = selected===z.key;
                  return (
                    <button key={z.key} data-rail-key={z.key} onClick={()=>handleSelect(z.key)}
                      className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs transition-all duration-300 ${hasInteracted ? "snap-center" : "snap-start"}`}
                      style={{
                        ...HI,
                        background: isActive ? C.violet : "rgba(108,79,224,0.12)",
                        color: isActive ? "#fff" : C.lavender,
                        border: `1px solid ${isActive ? C.violet : "rgba(185,174,240,0.3)"}`,
                        boxShadow: isActive ? "0 0 14px rgba(108,79,224,0.4)" : "none",
                        opacity: isActive ? 1 : 0.6,
                        transform: isActive ? "scale(1.06)" : "scale(0.95)",
                      }}>
                      {z.name}
                    </button>
                  );
                })}
                <div className="flex-shrink-0" style={{ width: hasInteracted ? "50%" : "6vw" }} aria-hidden />
              </div>
            </div>
            {/* Tablet / desktop: wrapped chip row */}
            <div className="hidden sm:flex flex-wrap justify-center lg:justify-start gap-2 mb-6">
              {zodiacSigns.map(z=>(
                <button key={z.key} onClick={()=>handleSelect(z.key)}
                  className="px-3 py-1.5 rounded-full text-xs transition-all duration-200"
                  style={{
                    ...HI,
                    background: selected===z.key ? C.violet : "rgba(108,79,224,0.12)",
                    color: selected===z.key ? "#fff" : C.lavender,
                    border: `1px solid ${selected===z.key ? C.violet : "rgba(185,174,240,0.3)"}`,
                    boxShadow: selected===z.key ? "0 0 14px rgba(108,79,224,0.4)" : "none",
                  }}>
                  {z.name}
                </button>
              ))}
            </div>
            <TarotCardBorder>
              <div className="p-8 relative">
                <CloudOrnamentCorner className="absolute top-0 right-0 w-28 h-20 opacity-50 pointer-events-none" />
                <p className="text-[#B9AEF0] text-xs mb-2" style={HI}>{today}</p>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background:"rgba(108,79,224,0.2)", border:"1px solid rgba(185,174,240,0.35)", color:C.lavender }}>
                    <ZodiacSignIcon sign={selected} className="w-5 h-5" />
                  </div>
                  <h3 className="text-2xl text-white" style={HI}>{sign.name}</h3>
                </div>
                <p className="text-[#B9AEF0] leading-relaxed mb-6" style={HI}>{horoscopes[selected]}</p>
                <PillButton size="sm" onClick={scrollToBooking}>पूर्ण एवं व्यक्तिगत राशिफल प्राप्त करें</PillButton>
              </div>
            </TarotCardBorder>
          </div>
        </div>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 8 — MOON PHASE TRACKER  (NEW)
   Framed as "the moon and your mind" storytelling, keeping the phase
   list but pairing it with a stronger closing narrative + CTA.

   FIX: mobile rail previously showed a coverflow-style row with the
   active phase centered but neighbouring phases still visibly peeking
   in on either side. Per updated spec this now renders as a true
   single-item centered display on mobile — only the active phase is
   shown/visible; neighbours are not rendered in the peek row at all.
   Users move between phases using the prev/next arrows around the
   single centered card instead of swiping through a multi-item strip.
══════════════════════════════════════════════════════════════ */

const moonPhases = [
  { phase:0, name:"अमावस्या",       energy:"नई शुरुआत और इरादे निर्धारित करने का समय।" },
  { phase:1, name:"वैक्सिंग क्रेसेंट", energy:"बीज बोएँ — इच्छाएँ प्रकट होना शुरू होती हैं।" },
  { phase:2, name:"प्रथम चतुर्थांश",  energy:"कार्रवाई करें, बाधाओं को पार करें।" },
  { phase:3, name:"वैक्सिंग गिब्बस", energy:"परिष्कृत करें और परिणामों को आमंत्रित करें।" },
  { phase:4, name:"पूर्णिमा",        energy:"परिणति और प्रकाश — भावनाएँ तीव्र होती हैं।" },
  { phase:5, name:"वेनिंग गिब्बस",   energy:"आभारी रहें और जो अर्जित किया उसे साझा करें।" },
  { phase:6, name:"अंतिम चतुर्थांश", energy:"प्रतिबिंबित करें, क्षमा करें, छोड़ें।" },
  { phase:7, name:"वेनिंग क्रेसेंट", energy:"विश्राम करें, शांत हों, अंधेरे में बैठें।" },
];

function MoonPhaseTracker() {
  const [selectedPhase, setSelectedPhase] = useState(4); // Full moon for demo
  const currentPhase = moonPhases[selectedPhase];

  function goPrev() {
    setSelectedPhase(p => (p - 1 + moonPhases.length) % moonPhases.length);
  }
  function goNext() {
    setSelectedPhase(p => (p + 1) % moonPhases.length);
  }

  return (
    <section className="relative overflow-hidden py-20 px-6" style={{ background: C.bg1 }}>
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>चंद्रमा और आपका मन</SectionHeading></div>
        <ConstellationDivider />
        <p className="text-center text-[#B9AEF0] max-w-xl mx-auto mt-4 mb-10 leading-relaxed" style={HI}>
          चंद्रमा हर 29 दिनों में एक पूरा चक्र पूरा करता है, और साथ ही आपकी भावनाओं, नींद और निर्णयों को भी प्रभावित करता है। आज के चरण को जानें — और अपनी जन्म कुंडली में चंद्रमा की भूमिका को गहराई से समझें।
        </p>

        {/* Mobile: single-item centered display — only the active phase is
            shown, no neighbouring items/peek. Prev/next arrows step through
            phases one at a time. */}
        <div className="md:hidden mb-8 flex items-center justify-center gap-4">
          <button onClick={goPrev} aria-label="पिछला चरण"
            className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
            style={{ border:"1px solid rgba(185,174,240,0.35)", color:C.lavender, background:"rgba(108,79,224,0.12)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M15 6 L9 12 L15 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>

          <div className="flex flex-col items-center gap-2 px-6 py-5 rounded-2xl w-48"
            style={{
              background: "rgba(108,79,224,0.22)",
              border: "1px solid rgba(185,174,240,0.55)",
              boxShadow: "0 0 20px rgba(108,79,224,0.4)",
            }}>
            <MoonCrescentIcon phase={currentPhase.phase} className="w-8 h-8 flex-shrink-0" style={{ color: C.lavender }} />
            <p className="text-sm text-white text-center" style={HI}>{currentPhase.name}</p>
          </div>

          <button onClick={goNext} aria-label="अगला चरण"
            className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
            style={{ border:"1px solid rgba(185,174,240,0.35)", color:C.lavender, background:"rgba(108,79,224,0.12)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 6 L15 12 L9 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-8 items-center">
          {/* Phase strip — desktop/tablet only, vertical list */}
          <div className="hidden md:flex flex-1 flex-col gap-3 w-full">
            {moonPhases.map(mp => {
              const isCurrent = mp.phase === selectedPhase;
              return (
                <button key={mp.phase} onClick={()=>setSelectedPhase(mp.phase)}
                  className="w-full text-left flex items-center gap-4 px-4 py-3 rounded-xl transition-all"
                  style={{
                    background: isCurrent ? "rgba(108,79,224,0.2)" : "rgba(30,21,66,0.5)",
                    border: `1px solid ${isCurrent ? "rgba(185,174,240,0.5)" : "rgba(185,174,240,0.15)"}`,
                    boxShadow: isCurrent ? "0 0 16px rgba(108,79,224,0.3)" : "none",
                  }}>
                  <MoonCrescentIcon phase={mp.phase} className="w-6 h-6 flex-shrink-0"
                    style={{ color: isCurrent ? C.lavender : C.dim }} />
                  <div>
                    <p className="text-sm text-white" style={HI}>{mp.name}{isCurrent&&" ← आज"}</p>
                    {isCurrent && <p className="text-xs text-[#B9AEF0]" style={HI}>{mp.energy}</p>}
                  </div>
                </button>
              );
            })}
          </div>
          {/* Current phase card */}
          <TarotCardBorder className="md:w-72 flex-shrink-0 w-full">
            <div className="p-8 text-center flex flex-col items-center gap-4">
              <MoonCrescentIcon phase={currentPhase.phase} className="w-20 h-20 text-[#B9AEF0]" />
              <h3 className="text-xl text-white" style={HI}>{currentPhase.name}</h3>
              <p className="text-[#B9AEF0] text-sm leading-relaxed" style={HI}>{currentPhase.energy}</p>
              <div className="text-xs text-[#E8D9A0]" style={HI}>आज की ऊर्जा</div>
              <PillButton size="sm" onClick={scrollToBooking}>चंद्रमा का असर जानें</PillButton>
            </div>
          </TarotCardBorder>
        </div>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 9 — MEET THE TEAM  (NEW)
══════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════
   SECTION 10 — TESTIMONIALS
══════════════════════════════════════════════════════════════ */

const testimonials = [
  { quote:"सुजीत मिश्रा जी ने जन्म कुंडली की व्याख्या बहुत स्पष्ट और व्यावहारिक तरीके से की। मार्गदर्शन भरोसेमंद लगा और अगले कदम समझ में आए।", author:"अनाम ग्राहक", stars:5 },
  { quote:"विवाह और करियर को लेकर जो उलझन थी, उस पर बहुत संतुलित सलाह मिली। भाषा सीधी थी और उपाय भी आसान थे।", author:"अनाम ग्राहक", stars:5 },
  { quote:"वास्तु और ग्रह शांति से जुड़ी सलाह में विस्तार भी था और समाधान भी। परिवार के लिए यह परामर्श उपयोगी रहा।", author:"अनाम ग्राहक", stars:5 },
];

function Stars({ count }: { count:number }) {
  return <div className="flex gap-1">{Array.from({length:count},(_,i)=><span key={i} className="text-[#E8D9A0] text-sm">★</span>)}</div>;
}

function Testimonials() {
  const starDots = Array.from({length:40},(_,i)=>({
    w: Math.random()*2+1, t: Math.random()*100, l: Math.random()*100, o: Math.random()*0.6+0.2
  }));
  return (
    <section className="relative overflow-hidden py-20 px-6" style={{ background: C.bg1 }}>
      <ZodiacBgLayer flip={true} opacity={0.18} dim="rgba(26,19,53,0.7)" speed={0.05} />
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>ग्राहक क्या कहते हैं</SectionHeading></div>
        <ConstellationDivider />
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t,i)=>(
            <TarotCardBorder key={i}>
              <div className="p-7 flex flex-col gap-4">
                <Stars count={t.stars} />
                <p className="text-[#B9AEF0] italic leading-relaxed text-sm" style={HI}>"{t.quote}"</p>
                <p className="text-[#E8D9A0] text-xs tracking-widest uppercase" style={CINZEL}>— {t.author}</p>
              </div>
            </TarotCardBorder>
          ))}
        </div>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 11 — PRICING
   Mobile: centered snap-carousel with the "popular" plan opening in
   the center and a visible peek of the neighbouring plan on either
   side, matching the rail concept used across the page.

   FIX: the popular plan now reliably centers on first load. The
   center-detection scroll handler no longer fights with the initial
   programmatic scroll (which now runs after layout settles, see
   useCenterSnapScroll), and the popular card is visually marked with a
   "default" badge treatment so its centered position reads as
   intentional rather than incidental. The hook is also driven by the
   plan's own name (a stable key) rather than its array index, since
   this rail — like the others — renders a leading spacer that would
   otherwise desync a positional lookup.
══════════════════════════════════════════════════════════════ */

const plans = [
  { name:"परामर्श", price:"मूल्य हेतु संपर्क करें", popular:false,
    features:["एकल प्रश्न परामर्श","जन्म कुंडली की संक्षिप्त समीक्षा","फोन/व्हाट्सऐप समन्वय","सटीक मार्गदर्शन"] },
  { name:"कुंडली मिलान", price:"मूल्य हेतु संपर्क करें", popular:true,
    features:["विवाह हेतु गुण मिलान","मुहूर्त परामर्श","परिवारिक अनुकूलता विश्लेषण","उपाय सहित मार्गदर्शन"] },
  { name:"पूर्ण सेवा", price:"मूल्य हेतु संपर्क करें", popular:false,
    features:["जन्म कुंडली + दोष विश्लेषण","उपाय और अनुष्ठान सुझाव","फॉलो-अप समन्वय","ज्योतिष और वास्तु दोनों परामर्श"] },
];

function PricingCard({ plan }: { plan: typeof plans[number] }) {
  return (
    <div
      className={`relative flex flex-col rounded-3xl border transition-all duration-300 h-full ${plan.popular?"md:scale-105 lg:scale-110":""}`}
      style={{
        borderColor: plan.popular ? "rgba(108,79,224,0.8)" : "rgba(185,174,240,0.25)",
        background:   plan.popular ? "linear-gradient(160deg,#2e2060 0%,#1e1542 100%)" : C.card,
        boxShadow:    plan.popular ? "0 0 40px rgba(108,79,224,0.35)" : "none",
      }}>
      {plan.popular&&(
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-5 py-1 rounded-full text-xs tracking-widest uppercase text-white whitespace-nowrap"
          style={{ ...HI, background:C.violet, boxShadow:"0 0 16px rgba(108,79,224,0.6)" }}>
          सबसे लोकप्रिय
        </div>
      )}
      <div className="p-8 flex flex-col gap-6">
        <div className="text-center">
          <p className="text-[#B9AEF0] text-xs tracking-[0.35em] uppercase mb-2" style={HI}>{plan.name}</p>
          <p className="text-4xl font-bold text-white" style={CINZEL}>{plan.price}</p>
        </div>
        <ul className="flex flex-col gap-3">
          {plan.features.map(f=>(
            <li key={f} className="flex items-start gap-2">
              <StarGlyph size={9} className="text-[#E8D9A0] mt-1 flex-shrink-0" />
              <span className="text-[#B9AEF0] text-sm" style={HI}>{f}</span>
            </li>
          ))}
        </ul>
        <PillButton size="sm" onClick={scrollToBooking}>{plan.name} चुनें</PillButton>
      </div>
    </div>
  );
}

function Pricing() {
  const popularIndex = Math.max(0, plans.findIndex(p=>p.popular));
  const [activePlan, setActivePlan] = useState(popularIndex);
  const trackRef = useCenterSnapScroll(plans[activePlan]?.name ?? plans[0].name);
  const userScrolled = useRef(false);

  // Detect which card is centered as the user swipes, so the dots / peek stay in sync.
  // Guarded so it only reacts to real user scroll gestures, not the
  // programmatic centering scroll fired on mount by useCenterSnapScroll.
  function handleScroll() {
    if (!userScrolled.current) return;
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0, closestDist = Infinity;
    Array.from(track.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const elCenter = el.offsetLeft + el.clientWidth / 2;
      const dist = Math.abs(elCenter - center);
      if (dist < closestDist) { closestDist = dist; closest = i; }
    });
    setActivePlan(closest);
  }

  return (
    <section className="relative overflow-hidden py-20 px-6" style={{ background: C.bg0 }}>
      <ParallaxLayer speed={0.04} className="absolute inset-0 w-full h-full pointer-events-none">
        <PlanetGlyphsBg className="w-full h-full text-[#B9AEF0] opacity-40" />
      </ParallaxLayer>
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>पैकेज</SectionHeading></div>
        <ConstellationDivider />

        {/* Mobile / tablet: centered snap-carousel, popular plan opens centered by default */}
        <div className="lg:hidden mt-12 -mx-6 px-6">
          <div
            ref={trackRef}
            onScroll={handleScroll}
            onTouchStart={()=>{ userScrolled.current = true; }}
            onWheel={()=>{ userScrolled.current = true; }}
            className="flex items-stretch gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2"
            style={{ scrollPaddingLeft: "9%", scrollPaddingRight: "9%" }}
          >
            {/* spacer sized to center the first/last card fully in view */}
            <div className="flex-shrink-0" style={{ width: "9vw" }} aria-hidden />
            {plans.map((plan,i) => (
              <div key={plan.name} data-rail-key={plan.name}
                className="flex-shrink-0 snap-center w-[82vw] sm:w-[380px] transition-all duration-300"
                style={{ opacity: activePlan===i ? 1 : 0.55, transform: activePlan===i ? "scale(1)" : "scale(0.92)" }}>
                <PricingCard plan={plan} />
              </div>
            ))}
            <div className="flex-shrink-0" style={{ width: "9vw" }} aria-hidden />
          </div>
          {/* dots */}
          <div className="flex justify-center gap-2 mt-6">
            {plans.map((plan,i)=>(
              <button key={plan.name} aria-label={plan.name} onClick={()=>{ userScrolled.current = true; setActivePlan(i); }}
                className="rounded-full transition-all duration-300"
                style={{
                  width: activePlan===i ? "20px" : "6px", height:"6px",
                  background: activePlan===i ? C.violet : "rgba(185,174,240,0.35)",
                }} />
            ))}
          </div>
        </div>

        {/* Desktop: static three-column grid */}
        <div className="hidden lg:grid mt-12 grid-cols-3 gap-6 items-center">
          {plans.map(plan=>(<PricingCard key={plan.name} plan={plan} />))}
        </div>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 12 — FAQ  (NEW)
══════════════════════════════════════════════════════════════ */

const faqs = [
  { q:"परामर्श में कितना समय लगता है?", a:"सेवा के प्रकार के अनुसार समय बदलता है। बुकिंग के बाद समय-निर्धारण साझा किया जाता है और आवश्यकता के अनुसार समन्वय किया जाता है।" },
  { q:"क्या मुझे पहले से जन्म विवरण देना होगा?", a:"जन्म कुंडली, कुंडली मिलान या विस्तृत विश्लेषण के लिए जन्म तिथि, समय और स्थान देना उपयोगी रहता है।" },
  { q:"मेरी जानकारी कितनी गोपनीय है?", a:"पूर्णतः गोपनीय। आपके साझा किए गए विवरण और परामर्श की जानकारी साझा नहीं की जाती।" },
  { q:"क्या मैं विशेष प्रश्न पूछ सकता/सकती हूँ?", a:"हाँ। बुकिंग फॉर्म में अपना प्रश्न या आवश्यकता लिखें ताकि परामर्श उसी अनुसार तैयार हो सके।" },
  { q:"यदि मुझे अनुवर्ती सहायता चाहिए तो?", a:"आवश्यक होने पर अतिरिक्त समन्वय किया जा सकता है। कृपया संपर्क विवरण के माध्यम से बात करें।" },
];

function FAQ() {
  const [open, setOpen] = useState<number|null>(null);
  return (
    <section className="relative overflow-hidden py-20 px-6" style={{ background: C.bg1 }}>
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>सामान्य प्रश्न</SectionHeading></div>
        <ConstellationDivider />
        <div className="mt-10 flex flex-col gap-3">
          {faqs.map((faq,i)=>{
            const isOpen = open===i;
            return (
              <div key={i} className="rounded-2xl border overflow-hidden transition-all duration-200"
                style={{
                  borderColor: isOpen ? "rgba(185,174,240,0.5)" : "rgba(185,174,240,0.2)",
                  background: isOpen ? "rgba(30,21,66,0.9)" : "rgba(19,13,42,0.6)",
                }}>
                <button className="w-full flex items-center justify-between px-6 py-4 text-left"
                  onClick={()=>setOpen(isOpen?null:i)}>
                  <span className="text-white text-sm" style={HI}>{faq.q}</span>
                  <StarGlyph size={14}
                    className={`text-[#E8D9A0] flex-shrink-0 ml-4 transition-transform duration-300 ${isOpen?"rotate-45":""}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5">
                    <p className="text-[#B9AEF0] text-sm leading-relaxed" style={HI}>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <SectionTransition className="bottom-0" />
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   SECTION 13 — BOOKING FORM
   id="booking" — every CTA on the page scrolls here.
══════════════════════════════════════════════════════════════ */

/* Confirmation popup shown right after a successful booking submission.
   Summarises the chosen date/time so the person can double-check it, and
   can be dismissed to return to (and reset) the form. */
function BookingConfirmedModal({ form, onClose }: {
  form: { name:string; email:string; date:string; time:string; service:string; message:string };
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const formattedDate = form.date
    ? new Date(form.date + "T00:00:00").toLocaleDateString("hi-IN", { day:"numeric", month:"long", year:"numeric" })
    : null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-6"
      style={{ background:"rgba(8,5,20,0.82)", backdropFilter:"blur(6px)", WebkitBackdropFilter:"blur(6px)", animation:"modalBgIn 0.25s ease-out" }}
      onClick={onClose}
      role="dialog" aria-modal="true"
    >
      <div
        onClick={e=>e.stopPropagation()}
        className="relative w-full max-w-sm p-8 rounded-3xl text-center"
        style={{ background:C.card, border:"1px solid rgba(185,174,240,0.4)", boxShadow:"0 0 60px rgba(108,79,224,0.45)", animation:"modalPopIn 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}
      >
        <StarCorners size={14} />
        <div className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center"
          style={{ background:"rgba(108,79,224,0.25)", border:"1px solid rgba(185,174,240,0.4)", boxShadow:"0 0 24px rgba(108,79,224,0.5)" }}>
          <StarGlyph size={30} className="text-[#E8D9A0]" />
        </div>
        <h3 className="text-2xl text-white mb-2" style={HI_SERIF}>बुकिंग सफल रही ✦</h3>
        <p className="text-[#B9AEF0] text-sm leading-relaxed mb-5" style={HI}>
          आपका अनुरोध प्राप्त हो गया है। हम 24 घंटों के भीतर आपके सत्र की पुष्टि करेंगे।
        </p>
        {(formattedDate || form.time || form.service) && (
          <div className="mb-6 rounded-2xl p-4 text-left flex flex-col gap-2"
            style={{ background:"rgba(108,79,224,0.1)", border:"1px solid rgba(185,174,240,0.25)" }}>
            {form.service && (
              <p className="text-xs text-[#B9AEF0]" style={HI}><span className="text-[#E8D9A0]">सेवा:</span> {form.service}</p>
            )}
            {formattedDate && (
              <p className="text-xs text-[#B9AEF0]" style={HI}><span className="text-[#E8D9A0]">दिनांक:</span> {formattedDate}</p>
            )}
            {form.time && (
              <p className="text-xs text-[#B9AEF0]" style={HI}><span className="text-[#E8D9A0]">समय:</span> {form.time}</p>
            )}
          </div>
        )}
        <PillButton size="md" onClick={onClose}>ठीक है</PillButton>
      </div>
    </div>
  );
}

function BookingForm() {
  const emptyForm = { name:"", email:"", date:"", time:"", service:"", message:"" };
  const [form,setForm] = useState(emptyForm);
  const [submitted,setSubmitted] = useState(false);
  function handleSubmit(e:React.FormEvent){ e.preventDefault(); setSubmitted(true); }
  function handleClose(){ setSubmitted(false); setForm(emptyForm); }
  const inputCls = "w-full rounded-xl px-4 py-3 text-sm text-white placeholder-[#6a5fa0] outline-none focus:ring-1 focus:ring-[#6C4FE0] transition";
  const inputStyle = { ...HI, background:"rgba(185,174,240,0.08)", border:"1px solid rgba(185,174,240,0.25)" };
  return (
    <section id="booking" className="py-20 px-6 relative overflow-hidden" style={{ background: C.bg0 }}>
      <style>{`
        @keyframes modalBgIn { from { opacity:0; } to { opacity:1; } }
        @keyframes modalPopIn { from { opacity:0; transform:scale(0.92) translateY(10px); } to { opacity:1; transform:scale(1) translateY(0); } }
      `}</style>
      {/* crystal ball ambient */}
      <ParallaxLayer speed={0.04} className="absolute bottom-8 right-8 w-32 h-32 pointer-events-none">
        <CrystalBall className="w-full h-full text-[#B9AEF0] opacity-10" />
      </ParallaxLayer>
      <div className="max-w-2xl mx-auto relative z-10">
        <div className="text-center mb-4"><SectionHeading>अपना पठन बुक करें</SectionHeading></div>
        <ConstellationDivider />
        <div className="mt-12 relative p-6 sm:p-8 md:p-10"
          style={{ border:"1px solid rgba(185,174,240,0.35)", borderRadius:"24px", background:"rgba(30,21,66,0.8)" }}>
          <StarCorners />
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input className={inputCls} style={inputStyle} placeholder="आपका नाम"
                value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
              <input type="email" className={inputCls} style={inputStyle} placeholder="ईमेल पता"
                value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="date" className={inputCls} style={{...inputStyle,colorScheme:"dark"}}
                value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required />
              <input type="time" className={inputCls} style={{...inputStyle,colorScheme:"dark"}}
                value={form.time} onChange={e=>setForm({...form,time:e.target.value})} required />
            </div>
            <select className={inputCls} style={{...inputStyle,appearance:"none" as const}}
              value={form.service} onChange={e=>setForm({...form,service:e.target.value})} required>
              <option value="" disabled>सेवा चुनें</option>
              {services.map(s=>(
                <option key={s.label} value={s.title} style={{background:C.card}}>{s.title}</option>
              ))}
            </select>
            <textarea rows={4} className={inputCls} style={inputStyle}
              placeholder="आपका प्रश्न या संदेश (वैकल्पिक)"
              value={form.message} onChange={e=>setForm({...form,message:e.target.value})} />
            <div className="flex justify-center mt-2">
              <PillButton size="md">अपना पठन अनुरोध करें</PillButton>
            </div>
            <p className="text-center text-xs text-[#6a5fa0] mt-2" style={HI}>
              हम 24 घंटों के भीतर उत्तर देते हैं। आपकी जानकारी पूर्णतः गोपनीय रखी जाती है।
            </p>
            <p className="text-center text-xs text-[#B9AEF0]" style={HI}>
              संपर्क: 9971276572 · House No. 24, Near Hanuman Mandir, VPO Bijwasan, New Delhi
            </p>
          </form>
        </div>
      </div>
      <SectionTransition className="bottom-0" />
      {submitted && <BookingConfirmedModal form={form} onClose={handleClose} />}
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
   FOOTER
══════════════════════════════════════════════════════════════ */

function Footer() {
  return (
    <footer className="py-14 px-6 relative overflow-hidden" style={{ background:"#0d0920" }}>
      {/* zodiac wheel ghost in footer bg */}
      <ZodiacWheelBg className="absolute -right-20 -bottom-20 w-72 h-72 opacity-10 pointer-events-none" />
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-6 text-center relative z-10">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden>
          <path d="M30 8a18 18 0 1 0 0 32 14 14 0 0 1 0-32z" fill="rgba(185,174,240,0.25)" stroke="rgba(185,174,240,0.5)" strokeWidth="1" />
          <circle cx="36" cy="14" r="1.5" fill="#E8D9A0" opacity="0.7" />
          <circle cx="38" cy="22" r="1"   fill="#E8D9A0" opacity="0.5" />
        </svg>
        <p className="text-2xl tracking-[0.3em] uppercase text-white" style={CINZEL}>ज्योतिषाचार्य सुजीत मिश्रा</p>
        <p className="text-[#6a5fa0] text-sm italic" style={HI}>ज्योतिष, वास्तु और धार्मिक अनुष्ठानों के लिए विश्वसनीय परामर्श।</p>
        <p className="text-[#B9AEF0] text-sm leading-relaxed" style={HI}>
          9971276572 · House No. 24, Near Hanuman Mandir, VPO Bijwasan, New Delhi
        </p>
        <nav className="flex flex-wrap justify-center gap-6" aria-label="Footer navigation">
          {["होम","सेवाएँ","हमारे बारे में","संपर्क करें"].map(link=>(
            <a key={link} href="#"
              className="text-xs tracking-widest text-[#B9AEF0] hover:text-white transition-colors"
              style={HI}>{link}</a>
          ))}
        </nav>
        <ConstellationDivider />
        <p className="text-xs text-[#6a5fa0]" style={HI}>
          © 2025 ज्योतिषाचार्य सुजीत मिश्रा. सर्वाधिकार सुरक्षित। यह जानकारी परामर्श उद्देश्यों के लिए है।
        </p>
      </div>
    </footer>
  );
}

/* ══════════════════════════════════════════════════════════════
   NAVIGATION
══════════════════════════════════════════════════════════════ */

function Nav() {
  const [open,setOpen] = useState(false);
  const links = [
    ["सेवाएँ","Services"], ["हमारे बारे में","About"],
    ["यह कैसे काम करता है","How It Works"], ["पैकेज","Pricing"],
  ];
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
      style={{ background:"rgba(19,13,42,0.85)", backdropFilter:"blur(12px)", borderBottom:"1px solid rgba(185,174,240,0.12)" }}>
      <span className="text-lg tracking-[0.25em] uppercase text-white" style={CINZEL}>ज्योतिषाचार्य सुजीत मिश्रा</span>
      <div className="hidden md:flex items-center gap-8">
        {links.map(([hi])=>(
          <a key={hi} href="#"
            className="text-xs tracking-widest text-[#B9AEF0] hover:text-white transition-colors"
            style={HI}>{hi}</a>
        ))}
      </div>
      <div className="hidden md:block">
        <PillButton size="sm" onClick={scrollToBooking}>अभी बुक करें</PillButton>
      </div>
      <button className="md:hidden flex flex-col gap-1.5 p-1" onClick={()=>setOpen(!open)} aria-label="मेनू">
        <span className="w-5 h-px bg-[#B9AEF0] block" />
        <span className="w-5 h-px bg-[#B9AEF0] block" />
        <span className="w-5 h-px bg-[#B9AEF0] block" />
      </button>
      {open&&(
        <div className="absolute top-full left-0 right-0 flex flex-col p-6 gap-4"
          style={{ background:"rgba(19,13,42,0.97)", borderBottom:"1px solid rgba(185,174,240,0.12)" }}>
          {links.map(([hi])=>(
            <a key={hi} href="#"
              className="text-xs tracking-widest text-[#B9AEF0] hover:text-white transition-colors"
              style={HI} onClick={()=>setOpen(false)}>{hi}</a>
          ))}
          <button className="text-xs tracking-widest text-[#B9AEF0] hover:text-white transition-colors text-left"
            style={HI} onClick={()=>{ setOpen(false); scrollToBooking(); }}>अभी बुक करें</button>
        </div>
      )}
    </nav>
  );
}

/* ══════════════════════════════════════════════════════════════
   APP ROOT
══════════════════════════════════════════════════════════════ */

export default function App() {
  useEffect(() => {
    const prev = document.documentElement.style.scrollBehavior;
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.style.scrollBehavior = reduceMotion ? "auto" : "smooth";
    return () => { document.documentElement.style.scrollBehavior = prev; };
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background:C.bg0 }}>
      <Nav />
      <div className="pt-16">
        <Hero />
        <Welcome />
        <AstrologerProfile
          name="सुजीत मिश्रा"
          title="ज्योतिषाचार्य · ज्योतिष एवं वास्तु विशेषज्ञ"
          bio="सुजीत मिश्रा ने श्री लाल बहादुर शास्त्री नेशनल संस्कृत यूनिवर्सिटी, दिल्ली से शिक्षा प्राप्त की है। वे जन्म कुंडली विश्लेषण, विवाह परामर्श, करियर और व्यवसाय मार्गदर्शन, तथा काल सर्प, पितृ दोष और अन्य दोष निवारण के लिए ज्योतिषीय एवं धार्मिक उपायों पर काम करते हैं।"
          whyLabel="सुजीत मिश्रा को क्यों चुनें?"
          whyChoose={[
            { label:"सटीक एवं विस्तृत विश्लेषण", desc:"जन्म कुंडली का गहन एवं सटीक अध्ययन।" },
            { label:"मान्यता प्राप्त शिक्षा", desc:"श्री लाल बहादुर शास्त्री नेशनल संस्कृत यूनिवर्सिटी, दिल्ली से स्नातक।" },
            { label:"समग्र समाधान", desc:"ज्योतिष, वास्तु शास्त्र एवं धार्मिक अनुष्ठान तीनों में विशेषज्ञता।" },
          ]}
          imageUrl={authorImage}
          imageAlt="सुजीत मिश्रा — ज्योतिषाचार्य एवं वास्तु विशेषज्ञ"
        />
        <Services />
        <RatnaSection />
        <HowItWorks />
        <ZodiacSignsSection />
        <DailyHoroscope />
        <MoonPhaseTracker />
        <Testimonials />
        <Pricing />
        <FAQ />
        <BookingForm />
        <Footer />
      </div>
    </div>
  );
}