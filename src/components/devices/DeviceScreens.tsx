import type { ReactNode } from "react";
import type { DevicesCopy } from "@/content";
import "./devices.css";

// Decorative device mockups, drawn in HTML/CSS so the text stays sharp and follows the page language.
// Every size inside a frame is in --u units: 1/360, 1/1000 or 1/1280 of the frame width,
// so a frame scales as one picture. The screens are hidden from screen readers;
// the composition around them carries one aria-label.

type Screens = DevicesCopy["screens"];

const Logo = () => (
  <span className="dv-logo">
    SPI<span>O</span>RA
  </span>
);

const icons = {
  home: <path d="M3 9l7-6 7 6v8H3z" />,
  doc: <path d="M5 2.5h7l3.5 3.5v11.5H5z" />,
  chat: <path d="M3 4h14v10H8l-4 3v-3H3z" />,
  user: (
    <>
      <circle cx="10" cy="7" r="3.5" />
      <path d="M3.5 17c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5" />
    </>
  ),
  people: (
    <>
      <circle cx="7.5" cy="7" r="3" />
      <path d="M2 17c.8-3 3-4.5 5.5-4.5S12.2 14 13 17M13 4a3 3 0 010 6M15 12.5c1.6.5 2.6 2 3 4.5" />
    </>
  ),
  list: <path d="M4 5h12M4 10h12M4 15h7" />,
  calendar: (
    <>
      <rect x="3" y="4" width="14" height="13" rx="2" />
      <path d="M3 8h14M7 2.5v3M13 2.5v3" />
    </>
  ),
  chart: <path d="M4 16V9M10 16V4M16 16v-5" />,
  camera: (
    <>
      <path d="M2.5 6.5h3L7.2 4h5.6l1.7 2.5h3v10h-15z" />
      <circle cx="10" cy="11.2" r="2.9" />
    </>
  ),
  check: <path d="M5 10.2l3.2 3 6.8-6.7" />,
};

type IconName = keyof typeof icons;

function Icon({ name }: { name: IconName }) {
  return (
    <svg className="dv-icon" viewBox="0 0 20 20" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

const tabIcons: IconName[] = ["home", "doc", "chat", "user"];

function TabBar({ tabs }: { tabs: readonly string[] }) {
  return (
    <div className="dv-tabbar">
      {tabs.map((tab, index) => (
        <span key={tab} className={index === 0 ? "is-active" : undefined}>
          <Icon name={tabIcons[index] ?? "home"} />
          {tab}
        </span>
      ))}
    </div>
  );
}

function Stages({ count, current }: { count: number; current: number }) {
  return (
    <span className="dv-track">
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={
            index < current
              ? "is-done"
              : index === current
                ? "is-now"
                : undefined
          }
        >
          <i />
          {index < count - 1 ? <b /> : null}
        </span>
      ))}
    </span>
  );
}

/* ---------- Frames ---------- */

export function PhoneFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className ? `dv dv-phone ${className}` : "dv dv-phone"}
      aria-hidden="true"
      data-audit-skip="size align inner fields image"
      data-nosnippet=""
    >
      <div className="dv-bezel">
        <div className="dv-glass">
          <span className="dv-island" />
          {children}
        </div>
      </div>
    </div>
  );
}

export function TabletFrame({ children }: { children: ReactNode }) {
  return (
    <div className="dv dv-tablet" aria-hidden="true" data-audit-skip="size align inner fields image"
      data-nosnippet="">
      <div className="dv-bezel">
        <div className="dv-glass">{children}</div>
      </div>
    </div>
  );
}

export function DesktopFrame({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="dv dv-desktop" aria-hidden="true" data-audit-skip="size align inner fields image"
      data-nosnippet="">
      <div className="dv-window">
        <div className="dv-titlebar">
          <span className="dv-appicon">S</span>
          <span>{title}</span>
          <span className="dv-winctl">
            <svg viewBox="0 0 12 12">
              <path d="M1 6h10" />
            </svg>
            <svg viewBox="0 0 12 12">
              <rect x="1.5" y="1.5" width="9" height="9" />
            </svg>
            <svg viewBox="0 0 12 12">
              <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" />
            </svg>
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Screens ---------- */

export function DesktopScreen({ screen }: { screen: Screens["desktop"] }) {
  return (
    <div className="dv-desk">
      <div className="dv-side">
        <Logo />
        {screen.nav.map((item, index) => (
          <span
            key={item}
            className={index === 0 ? "dv-nav is-active" : "dv-nav"}
          >
            {item}
          </span>
        ))}
        <span className="dv-me">
          <span className="dv-avatar">{screen.user.initials}</span>
          <span className="dv-stack">
            <span>{screen.user.name}</span>
            <span className="dv-muted dv-xs">{screen.user.role}</span>
          </span>
        </span>
      </div>
      <div className="dv-desk-main">
        <div className="dv-desk-head">
          <span className="dv-stack">
            <span className="dv-h1">{screen.greeting}</span>
            <span className="dv-muted">{screen.date}</span>
          </span>
          <span className="dv-btn">{screen.invite}</span>
        </div>
        <div className="dv-stats">
          {screen.stats.map((stat) => (
            <div className="dv-card dv-stat" key={stat.label}>
              <span className="dv-muted dv-xs">{stat.label}</span>
              <span className={`dv-num${stat.tone ? ` is-${stat.tone}` : ""}`}>
                {stat.value}
              </span>
            </div>
          ))}
        </div>
        <div className="dv-desk-grid">
          <div className="dv-card">
            <span className="dv-h2">{screen.clientsTitle}</span>
            <table className="dv-table">
              <thead>
                <tr>
                  {screen.columns.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {screen.rows.map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td className="dv-soft">{row.program}</td>
                    <td>
                      <span className={`dv-pill is-${row.tone}`}>
                        {row.stage}
                      </span>
                    </td>
                    <td className="dv-soft">{row.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="dv-card">
            <span className="dv-h2">{screen.tasksTitle}</span>
            {screen.tasks.map((task) => (
              <span className="dv-row dv-stack" key={task.title}>
                <span>{task.title}</span>
                <span
                  className={task.urgent ? "dv-xs is-orange" : "dv-xs dv-muted"}
                >
                  {task.meta}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TabletScreen({ screen }: { screen: Screens["tablet"] }) {
  const rail: IconName[] = ["home", "people", "list", "calendar", "chart"];
  return (
    <div className="dv-tab">
      <div className="dv-rail">
        <span className="dv-rail-logo">S</span>
        {rail.map((name, index) => (
          <span key={name} className={index === 1 ? "is-active" : undefined}>
            <Icon name={name} />
          </span>
        ))}
      </div>
      <div className="dv-tab-main">
        <div className="dv-tab-head">
          <span className="dv-avatar dv-avatar-l">{screen.initials}</span>
          <span className="dv-stack dv-grow">
            <span className="dv-h1">{screen.name}</span>
            <span className="dv-tags">
              {screen.tags.map((tag) => (
                <span
                  key={tag.label}
                  className={`dv-tag${tag.tone ? ` is-${tag.tone}` : ""}`}
                >
                  {tag.label}
                </span>
              ))}
            </span>
          </span>
          <span className="dv-btn">{screen.addTask}</span>
        </div>
        <div className="dv-tabs">
          {screen.tabs.map((tab, index) => (
            <span key={tab} className={index === 0 ? "is-active" : undefined}>
              {tab}
            </span>
          ))}
        </div>
        <div className="dv-card dv-stages">
          <span className="dv-split">
            <span className="dv-h2">{screen.stageTitle}</span>
            <span className="is-orange dv-s">{screen.stageChange}</span>
          </span>
          <span className="dv-steps">
            {screen.stages.map((stage, index) => (
              <span
                key={stage}
                className={
                  index < screen.current
                    ? "is-done"
                    : index === screen.current
                      ? "is-now"
                      : undefined
                }
              >
                <i />
                {stage}
              </span>
            ))}
          </span>
        </div>
        <div className="dv-tab-grid">
          <div className="dv-card">
            <span className="dv-h2">{screen.docsTitle}</span>
            {screen.docs.map((doc) => (
              <span className="dv-row dv-split" key={doc.name}>
                {doc.name}
                <span className={`dv-pill is-${doc.tone}`}>{doc.status}</span>
              </span>
            ))}
          </div>
          <div className="dv-card">
            <span className="dv-h2">{screen.tasksTitle}</span>
            {screen.tasks.map((task) => (
              <span
                className={
                  task.done ? "dv-row dv-todo is-done" : "dv-row dv-todo"
                }
                key={task.title}
              >
                <i />
                <span className="dv-grow">{task.title}</span>
                {task.meta ? (
                  <span
                    className={
                      task.urgent ? "dv-xs is-orange" : "dv-xs dv-muted"
                    }
                  >
                    {task.meta}
                  </span>
                ) : null}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhoneHomeScreen({ screen }: { screen: Screens["phone"] }) {
  return (
    <div className="dv-app">
      <div className="dv-app-body">
        <span className="dv-split">
          <Logo />
          <span className="dv-avatar">{screen.initials}</span>
        </span>
        <span className="dv-stack">
          <span className="dv-h1">{screen.greeting}</span>
          <span className="dv-muted dv-xs">{screen.caseLine}</span>
        </span>
        <div className="dv-card dv-gap">
          <span className="dv-split dv-xs dv-muted">
            <span>{screen.stageLabel}</span>
            <span>{screen.stageCount}</span>
          </span>
          <Stages count={6} current={2} />
          <span className="dv-h2">{screen.stageName}</span>
          <span className="dv-xs dv-muted dv-loose">{screen.stageNext}</span>
        </div>
        <div className="dv-card dv-gap">
          <span className="dv-xs dv-muted">{screen.needLabel}</span>
          <span className="dv-docline">
            <span className="dv-docicon">
              <Icon name="doc" />
            </span>
            <span className="dv-stack">
              <span className="dv-strong">{screen.needDoc}</span>
              <span className="dv-xxs is-orange">{screen.needDue}</span>
            </span>
          </span>
          <span className="dv-btn dv-btn-wide">
            <Icon name="camera" />
            {screen.cta}
          </span>
          <span className="dv-done">
            <span className="dv-tick">
              <Icon name="check" />
            </span>
            <span className="dv-grow">{screen.doneDoc}</span>
            <span className="dv-xs is-green">{screen.doneStatus}</span>
          </span>
        </div>
        <div className="dv-card dv-msg">
          <span className="dv-avatar dv-avatar-warm">
            {screen.message.initials}
          </span>
          <span className="dv-stack">
            <span className="dv-strong">
              {screen.message.name}{" "}
              <span className="dv-muted">· {screen.message.time}</span>
            </span>
            <span className="dv-xs dv-soft dv-loose">
              {screen.message.text}
            </span>
          </span>
        </div>
      </div>
      <TabBar tabs={screen.tabs} />
    </div>
  );
}

/** Client's documents: the pending document is photographed, uploaded and goes to review (CSS loop). */
export function PhoneDocsScreen({
  screen,
  tabs,
}: {
  screen: Screens["docs"];
  tabs: readonly string[];
}) {
  return (
    <div className="dv-app">
      <div className="dv-app-body">
        <span className="dv-split">
          <Logo />
        </span>
        <span className="dv-stack">
          <span className="dv-h1">{screen.title}</span>
          <span className="dv-muted dv-xs">{screen.caseLine}</span>
        </span>
        <div className="dv-card dv-pending">
          <span className="dv-docline">
            <span className="dv-docicon">
              <Icon name="doc" />
            </span>
            <span className="dv-stack dv-grow">
              <span className="dv-strong">{screen.pending.name}</span>
              <span className="dv-flip dv-xxs">
                <span className="is-orange dv-due-a">{screen.pending.due}</span>
                <span className="dv-due-b">
                  <span className="dv-pill is-blue">
                    {screen.pending.status}
                  </span>
                </span>
              </span>
            </span>
          </span>
          <span className="dv-flip dv-action">
            <span className="dv-btn dv-btn-wide dv-flip-a">
              <Icon name="camera" />
              {screen.pending.cta}
              <span className="dv-tap" />
            </span>
            <span className="dv-progress dv-flip-mid">
              <span className="dv-xs dv-muted">{screen.pending.uploading}</span>
              <span className="dv-bar">
                <i />
              </span>
            </span>
            <span className="dv-uploaded dv-flip-done">
              <span className="dv-tick">
                <Icon name="check" />
              </span>
              {screen.pending.uploaded}
            </span>
          </span>
        </div>
        <div className="dv-card dv-list">
          {screen.items.map((item) => (
            <span className="dv-row dv-split" key={item.name}>
              {item.name}
              <span className={`dv-pill is-${item.tone}`}>{item.status}</span>
            </span>
          ))}
        </div>
      </div>
      <span className="dv-toast">
        <span className="dv-tick">
          <Icon name="check" />
        </span>
        {screen.toast}
      </span>
      <TabBar tabs={tabs} />
    </div>
  );
}

/** Team's day: a task to check the new document arrives right after the client uploads it. */
export function PhoneTeamScreen({ screen }: { screen: Screens["team"] }) {
  return (
    <div className="dv-app">
      <div className="dv-app-body">
        <span className="dv-split">
          <Logo />
          <span className="dv-xs dv-muted">{screen.label}</span>
        </span>
        <span className="dv-stack">
          <span className="dv-h1">{screen.title}</span>
          <span className="dv-muted dv-xs">{screen.date}</span>
        </span>
        <div className="dv-incoming-slot">
          <div className="dv-incoming-clip">
            <div className="dv-card dv-incoming">
              <span className="dv-split">
                <span className="dv-strong">{screen.incoming.title}</span>
                <span className="dv-new">{screen.incoming.badge}</span>
              </span>
              <span className="dv-xs dv-muted">{screen.incoming.meta}</span>
            </div>
          </div>
        </div>
        {screen.tasks.map((task) => (
          <div className="dv-card dv-todo-card" key={task.title}>
            <span className="dv-todo">
              <i />
              <span className="dv-stack dv-grow">
                <span>{task.title}</span>
                <span
                  className={task.urgent ? "dv-xs is-orange" : "dv-xs dv-muted"}
                >
                  {task.meta}
                </span>
              </span>
            </span>
          </div>
        ))}
      </div>
      <TabBar tabs={screen.tabs} />
    </div>
  );
}
