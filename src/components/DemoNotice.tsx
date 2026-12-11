import { DEMO_NOTICE_POINTS, DEMO_NOTICE_TITLE } from "../data/demoNotice";

type DemoNoticeProps = {
  compact?: boolean;
};

export function DemoNotice({ compact = false }: DemoNoticeProps) {
  return (
    <aside className={`demo-notice${compact ? " demo-notice--compact" : ""}`} aria-label={DEMO_NOTICE_TITLE}>
      <p className="demo-notice__title">{DEMO_NOTICE_TITLE}</p>
      <ul className="demo-notice__list">
        {DEMO_NOTICE_POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </aside>
  );
}
