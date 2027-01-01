import { useEffect, useRef } from "react";
import { animate } from "motion";
import { Wordmark } from "./Wordmark";

type Props = {
  leaving: boolean;
  reduced: boolean;
  onEnter: () => void;
};

export function Intro({ leaving, reduced, onEnter }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    btnRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-intro-enter]"));
    if (reduced) {
      els.forEach((el) => animate(el, { opacity: [0, 1] }, { duration: 0.3 }));
      return;
    }
    els.forEach((el, i) =>
      animate(
        el,
        { opacity: [0, 1], y: [16, 0] },
        { type: "spring", bounce: 0, duration: 0.6, delay: 0.3 + i * 0.08 },
      ),
    );
  }, [reduced]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onEnter();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onEnter]);

  return (
    <div
      ref={rootRef}
      className="intro"
      data-state={leaving ? "leaving" : "idle"}
      role="dialog"
      aria-modal="true"
      aria-label="Genesis portfolio intro"
      onClick={onEnter}
    >
      <Wordmark leaving={leaving} reduced={reduced} />
      <div className="intro__content">
        <p className="intro__line" data-intro-enter>
          Genesis. Developer, building tools and software under the Quadton
          name.
        </p>
        <button
          ref={btnRef}
          type="button"
          className="intro__enter"
          data-intro-enter
          onClick={(e) => {
            e.stopPropagation();
            onEnter();
          }}
        >
          Enter
        </button>
        <p className="intro__hint" data-intro-enter>
          Click anywhere or press Enter
        </p>
      </div>
    </div>
  );
}
