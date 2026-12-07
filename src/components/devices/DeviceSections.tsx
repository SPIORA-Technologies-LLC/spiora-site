"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { DevicesCopy } from "@/content";
import {
  DesktopFrame,
  DesktopScreen,
  PhoneDocsScreen,
  PhoneFrame,
  PhoneHomeScreen,
  PhoneTeamScreen,
  TabletFrame,
  TabletScreen,
} from "./DeviceScreens";

/** Calls back once the element is in view (or at once when IntersectionObserver is missing). */
function useInView<T extends Element>(onChange: (visible: boolean) => void, threshold = 0.25) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      onChange(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => onChange(Boolean(entry?.isIntersecting)), { threshold });
    observer.observe(node);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

type DeviceId = "tablet" | "desktop" | "phone";

export function DeviceShowcase({ copy }: { copy: DevicesCopy }) {
  const { showcase, screens } = copy;
  const [selected, setSelected] = useState<DeviceId>("phone");
  // "idle" before hydration keeps everything visible; "armed" hides devices until they scroll in.
  const [reveal, setReveal] = useState<"idle" | "armed" | "in">("idle");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const stageRef = useInView<HTMLDivElement>((visible) => {
    setReveal((state) => (state === "in" ? state : visible ? "in" : "armed"));
  }, 0.2);

  const ids = showcase.items.map((item) => item.id as DeviceId);

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + ids.length) % ids.length;
    setSelected(ids[next]);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="devices" data-selected={selected}>
      <div className="devices-tabs" role="tablist" aria-label={showcase.tabsLabel}>
        {showcase.items.map((item, index) => (
          <button
            key={item.id}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`device-tab-${item.id}`}
            aria-selected={selected === item.id}
            aria-controls="device-stage"
            tabIndex={selected === item.id ? 0 : -1}
            onClick={() => setSelected(item.id as DeviceId)}
            onKeyDown={(event) => onTabKey(event, index)}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div
        ref={stageRef}
        id="device-stage"
        className="devices-stage"
        data-reveal={reveal}
        role="img"
        aria-label={showcase.label}
      >
        <div className="devices-glow" aria-hidden="true" />
        <div className="devices-slot devices-slot-desktop" data-device="desktop">
          <DesktopFrame title={screens.desktop.window}>
            <DesktopScreen screen={screens.desktop} />
          </DesktopFrame>
        </div>
        <div className="devices-slot devices-slot-tablet" data-device="tablet">
          <TabletFrame>
            <TabletScreen screen={screens.tablet} />
          </TabletFrame>
        </div>
        <div className="devices-slot devices-slot-phone" data-device="phone">
          <PhoneFrame>
            <PhoneHomeScreen screen={screens.phone} />
          </PhoneFrame>
        </div>
      </div>

      <ul className="devices-notes">
        {showcase.items.map((item) => (
          <li key={item.id} data-device={item.id}>
            <p className="devices-note-name">{item.name}</p>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AppPhones({ copy }: { copy: DevicesCopy }) {
  const { app, screens } = copy;
  const [playing, setPlaying] = useState(false);
  const ref = useInView<HTMLDivElement>(setPlaying, 0.35);

  return (
    <div ref={ref} className={playing ? "app-phones is-playing" : "app-phones"} role="img" aria-label={app.label}>
      <div className="app-phone app-phone-client">
        <PhoneFrame>
          <PhoneDocsScreen screen={screens.docs} tabs={screens.phone.tabs} />
        </PhoneFrame>
      </div>
      <div className="app-phone app-phone-team">
        <PhoneFrame>
          <PhoneTeamScreen screen={screens.team} />
        </PhoneFrame>
      </div>
    </div>
  );
}
