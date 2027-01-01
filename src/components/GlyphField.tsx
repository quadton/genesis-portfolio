import { useEffect, useRef } from "react";

type Cell = {
  px: number;
  py: number;
  ch: string;
  a: number;
  seed: number;
};

const CHARS = ".:-=+*#%@/\\|_01";
const FONT_STACK = '"JetBrains Mono Variable", ui-monospace, monospace';

function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function GlyphField({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cells: Cell[] = [];
    let W = 0;
    let H = 0;
    let cellW = 15;
    let cellH = 23;
    let raf = 0;
    let running = true;
    const t0 = performance.now();
    const pointer = { x: -9999, y: -9999, active: false };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cellW = W < 560 ? 13 : 15;
      cellH = cellW * 1.55;
      const cols = Math.ceil(W / cellW);
      const rows = Math.ceil(H / cellH);
      cells = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const seed = hash(c * 7.3 + r * 3.1 + 11);
          if (seed < 0.44) continue;
          cells.push({
            px: (c + 0.5) * cellW,
            py: (r + 0.5) * cellH,
            ch: CHARS[Math.floor(hash(seed * 91.3) * CHARS.length)],
            a: 0.08 + hash(seed * 17.9) * 0.1,
            seed,
          });
        }
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.font = `500 ${Math.round(cellW * 0.95)}px ${FONT_STACK}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const R = 150;
      for (const c of cells) {
        let f = 0;
        if (pointer.active) {
          const dx = c.px - pointer.x;
          const dy = c.py - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < R) f = 1 - d / R;
        }
        const pulse = reduced ? 0 : Math.sin(time * 0.0012 + c.seed * 30) * 0.04;
        const a = Math.min(0.9, Math.max(0.04, c.a + f * 0.6 + pulse));
        const r = Math.round(191 + (255 - 191) * f);
        const g = Math.round(232 + (46 - 232) * f);
        const b = Math.round(210 + (136 - 210) * f);
        const ch =
          f > 0.35
            ? CHARS[
                (Math.floor(c.seed * 977) + Math.floor(time * 0.005)) %
                  CHARS.length
              ]
            : c.ch;
        const ox = pointer.active ? (c.px - pointer.x) * f * 0.07 : 0;
        const oy = pointer.active ? (c.py - pointer.y) * f * 0.07 : 0;
        ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
        ctx.fillText(ch, c.px + ox, c.py + oy);
      }
    };

    const frame = (now: number) => {
      if (!running) return;
      if (!document.hidden) draw(now - t0);
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.y > -20 &&
        pointer.y < H + 20 &&
        pointer.x > -20 &&
        pointer.x < W + 20;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    const start = () => {
      build();
      draw(reduced ? 0 : performance.now() - t0);
    };

    const ro = new ResizeObserver(start);
    ro.observe(canvas);
    start();

    if (!reduced) {
      raf = requestAnimationFrame(frame);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [reduced]);

  return <canvas ref={ref} className="glyph-field" aria-hidden="true" />;
}
