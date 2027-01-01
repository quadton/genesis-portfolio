import { useMemo, type CSSProperties, type ReactNode } from "react";
import type { Project } from "../content";

function renderDiagram(diagram: string) {
  return diagram.split("\n").map((line, i) => {
    const parts: ReactNode[] = [];
    const re = /([█▓▒░]+)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = re.exec(line))) {
      if (m.index > last) parts.push(line.slice(last, m.index));
      parts.push(
        <span key={k++} className="bar">
          {m[0]}
        </span>,
      );
      last = m.index + m[0].length;
    }
    if (last < line.length) parts.push(line.slice(last));
    return (
      <span key={i} className="diagram__line">
        {parts}
        {"\n"}
      </span>
    );
  });
}

export function ProjectPlate({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const { name, kind, summary, detail, stack, status, foot, link, diagram, tint, id } =
    project;
  const flip = index % 2 === 1;
  const lines = useMemo(() => renderDiagram(diagram), [diagram]);

  return (
    <article
      className={`plate${flip ? " plate--flip" : ""}`}
      style={{ "--tint": `var(--${tint})` } as CSSProperties}
      data-enter
    >
      <div className="plate__bar">
        <span className="plate__id">{id}</span>
        <span className="plate__status">
          <span className="plate__dot" aria-hidden="true" />
          {status}
        </span>
      </div>
      <div className="plate__body">
        <div className="plate__copy">
          <p className="plate__kind">{kind}</p>
          <h3 className="plate__name">{name}</h3>
          <p className="plate__summary">{summary}</p>
          <p className="plate__detail">{detail}</p>
          <ul className="tags" aria-label={`${name} stack`}>
            {stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="plate__foot">
            {link ? (
              <a
                className="plate__link"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.label}
              </a>
            ) : (
              <span className="plate__note">Source is private</span>
            )}
            <span className="plate__footnote">{foot}</span>
          </div>
        </div>
        <pre className="plate__diagram" aria-hidden="true">
          {lines}
        </pre>
      </div>
    </article>
  );
}
