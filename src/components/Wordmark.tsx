import { useEffect, useRef } from "react";

type Cell = {
  px: number;
  py: number;
  ch: string;
  glyph: string;
  alpha: number;
  seed: number;
  accent: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
};

const FONT_STACK = '"JetBrains Mono Variable", ui-monospace, monospace';
const DISPLAY_STACK = '"Martian Mono Variable", ui-monospace, monospace';
const RAMP = " .,:;-=+*#%@";
const CRAZY = "01<>/\\[]{}()=+*#%&$@";

function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type Props = { leaving: boolean; reduced: boolean };

export function Wordmark({ leaving, reduced }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const leaveRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cells: Cell[] = [];
    let W = 0;
    let H = 0;
    let cellW = 0;
    let cellH = 0;
    let fontPx = 0;
    let raf = 0;
    let running = true;
    let last = performance.now();
    const t0 = last;
    let leavingLocal = false;
    const pointer = { x: -9999, y: -9999, active: false };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cols = Math.round(Math.min(96, Math.max(28, W / 11.5)));
      cellW = W / cols;
      cellH = cellW * 1.5;
      fontPx = cellW * 1.38;

      // Measure "GENESIS" in the display mono, then sample it to a character grid.
      const off = document.createElement("canvas");
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.font = `700 100px ${DISPLAY_STACK}`;
      const probe = octx.measureText("GENESIS");
      const tw0 = probe.width || 420;
      const asc = probe.actualBoundingBoxAscent || 75;
      const desc = probe.actualBoundingBoxDescent || 5;
      const th0 = asc + desc;
      const rows = Math.max(6, Math.ceil((((cols - 3) * th0) / tw0) * (cellW / cellH)));

      off.width = cols;
      off.height = rows;
      octx.clearRect(0, 0, cols, rows);
      octx.fillStyle = "#fff";
      octx.textAlign = "left";
      octx.textBaseline = "alphabetic";
      const scale = (cols - 3) / tw0;
      octx.font = `700 ${100 * scale}px ${DISPLAY_STACK}`;
      const x0 = (cols - tw0 * scale) / 2;
      const y0 = (rows - th0 * scale) / 2 + asc * scale;
      octx.fillText("GENESIS", x0, y0);

      const data = octx.getImageData(0, 0, cols, rows).data;
      const offsetY = Math.max(0, (H - rows * cellH) / 2);
      cells = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const a = data[(r * cols + c) * 4 + 3] / 255;
          if (a < 0.2) continue;
          const seed = hash(c * 12.9898 + r * 78.233);
          const idx = Math.min(
            RAMP.length - 1,
            Math.max(1, Math.round(a * (RAMP.length - 1) * 1.12)),
          );
          let accent = 0;
          if (seed < 0.022) accent = 1;
          else if (seed < 0.038) accent = 2;
          else if (seed < 0.054) accent = 3;
          cells.push({
            px: (c + 0.5) * cellW,
            py: offsetY + (r + 0.5) * cellH,
            ch: RAMP[idx],
            glyph: CRAZY[Math.floor(hash(seed * 91.7) * CRAZY.length)],
            alpha: 0.32 + 0.68 * a,
            seed,
            accent,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            tx: 0,
            ty: 0,
          });
        }
      }
    };

    const render = (now: number, dt: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.font = `700 ${fontPx}px ${FONT_STACK}`;
      const time = now - t0;
      const R = Math.max(64, cellW * 6.5);
      const k = 190;
      const damp = 24;

      for (const c of cells) {
        let force = 0;
        if (!leavingLocal) {
          if (pointer.active) {
            const dx = c.px - pointer.x;
            const dy = c.py - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < R) {
              force = 1 - dist / R;
              const pull = force * force * cellW * 0.9;
              c.tx = (dx / (dist || 1)) * pull;
              c.ty = (dy / (dist || 1)) * pull;
            } else {
              c.tx = 0;
              c.ty = 0;
            }
          } else {
            c.tx = 0;
            c.ty = 0;
          }
          c.vx += (-(c.ox - c.tx) * k - c.vx * damp) * dt;
          c.vy += (-(c.oy - c.ty) * k - c.vy * damp) * dt;
          c.ox += c.vx * dt;
          c.oy += c.vy * dt;
        } else {
          c.vx += (-(c.ox - c.tx) * k - c.vx * damp) * dt;
          c.vy += (-(c.oy - c.ty) * k - c.vy * damp) * dt;
          c.ox += c.vx * dt;
          c.oy += c.vy * dt;
        }

        const shimmer = Math.sin(time * 0.0015 + c.seed * 24) * 0.055;
        const alpha = Math.min(
          1,
          Math.max(0.14, c.alpha - 0.3 + shimmer + force * 0.55),
        );

        let r = 191;
        let g = 232;
        let b = 210;
        if (c.accent === 1) {
          r = 124;
          g = 196;
          b = 255;
        } else if (c.accent === 2) {
          r = 255;
          g = 216;
          b = 102;
        } else if (c.accent === 3) {
          r = 125;
          g = 242;
          b = 168;
        }
        r = Math.round(r + (255 - r) * force);
        g = Math.round(g + (46 - g) * force);
        b = Math.round(b + (136 - b) * force);

        const ch = force > 0.5 ? c.glyph : c.ch;
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
        ctx.fillText(ch, c.px + c.ox, c.py + c.oy);
      }
    };

    const staticDraw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.font = `700 ${fontPx}px ${FONT_STACK}`;
      for (const c of cells) {
        ctx.fillStyle = `rgba(191,232,210,${Math.min(1, c.alpha).toFixed(3)})`;
        ctx.fillText(c.ch, c.px, c.py);
      }
    };

    const frame = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
      last = now;
      render(now, dt);
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x > -40 &&
        pointer.x < W + 40 &&
        pointer.y > -40 &&
        pointer.y < H + 40;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    const start = () => {
      build();
      if (reduced || leavingLocal) {
        staticDraw();
        return;
      }
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };

    leaveRef.current = () => {
      if (reduced) return;
      leavingLocal = true;
      pointer.active = false;
      for (const c of cells) {
        const away = c.px - W / 2;
        c.tx = away * 0.5 + (hash(c.seed * 53.1) - 0.5) * 140;
        c.ty = -(c.py + H * 0.5 + hash(c.seed * 17.3) * H * 0.7);
      }
    };

    const ro = new ResizeObserver(start);
    ro.observe(canvas);
    start();

    // Re-sample once the display font has loaded.
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (running) start();
      });
    }

    if (!reduced) {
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

  useEffect(() => {
    if (leaving) leaveRef.current();
  }, [leaving]);

  return (
    <canvas
      ref={canvasRef}
      className="intro__canvas"
      aria-hidden="true"
      data-reduced={reduced ? "true" : "false"}
    />
  );
}
