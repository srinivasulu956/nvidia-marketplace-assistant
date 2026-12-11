import catalogStats from "../data/catalogStats.json";
import { EXAMPLE_QUESTIONS } from "../data/examples";
import { DemoNotice } from "./DemoNotice";

type SidebarProps = {
  disabled: boolean;
  onAsk: (question: string) => void;
};

const STAT_ITEMS = [
  { value: catalogStats.products, label: "products" },
  { value: catalogStats.specs, label: "cited specs" },
  { value: catalogStats.issues, label: "data issues" },
];

export function Sidebar({ disabled, onAsk }: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="About this assistant">
      <section className="sidebar__section">
        <h2 className="sidebar__heading">Catalog</h2>
        <dl className="stats">
          {STAT_ITEMS.map((item) => (
            <div className="stats__item" key={item.label}>
              <dt className="stats__label">{item.label}</dt>
              <dd className="stats__value">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="sidebar__text">
          Built from 20 datasheets by a Python pipeline. Every answer cites its datasheet and page.
        </p>
      </section>

      <section className="sidebar__section">
        <h2 className="sidebar__heading">Try a question</h2>
        <ul className="example-list">
          {EXAMPLE_QUESTIONS.map((example) => (
            <li key={example.question}>
              <button
                type="button"
                className="example"
                disabled={disabled}
                onClick={() => onAsk(example.question)}
              >
                <span className="example__kind">{example.kind}</span>
                <span className="example__question">{example.question}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <DemoNotice compact />

      <p className="sidebar__note">Demo for a Rapidflare take-home exercise. Not affiliated with NVIDIA.</p>
    </aside>
  );
}
