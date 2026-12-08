"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ActivityItem, ActivityPayload } from "@/lib/activity";

const KIND_LABEL = { commit: "Commit", pr: "Merged PR", release: "Release" } as const;
const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function level(count: number, max: number) {
  if (count <= 0) return 0;
  return Math.min(4, Math.ceil((count / Math.max(max, 1)) * 4));
}

function Graph({ calendar }: { calendar: NonNullable<ActivityPayload["calendar"]> }) {
  const max = Math.max(...calendar.weeks.flat(), 1);
  return (
    <>
      <div className="gh-graph" role="img" aria-label={`${calendar.total} contributions in the last year`}>
        {calendar.weeks.map((week, w) =>
          week.map((count, d) => <i key={`${w}-${d}`} data-l={level(count, max)} />),
        )}
      </div>
      <p className="meta">{calendar.total.toLocaleString("en-US")} contributions in the last year on GitHub.</p>
    </>
  );
}

function Item({ item }: { item: ActivityItem }) {
  return (
    <li>
      <span className="meta">{fmt.format(new Date(item.date))} · {KIND_LABEL[item.kind]} · {item.repo}</span>
      <br />
      <a href={item.url} data-activity={item.kind} rel="noopener noreferrer">{item.title}</a>
    </li>
  );
}

function isPayload(v: unknown): v is ActivityPayload {
  return typeof v === "object" && v !== null && Array.isArray((v as ActivityPayload).items);
}

/** Renders into #recent-activity-root inside the static portfolio markup; stays hidden if the API fails. */
export function RecentActivity() {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [data, setData] = useState<ActivityPayload | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setRoot(document.getElementById("recent-activity-root"));
    fetch("/api/activity", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => { if (isPayload(json) && (json.items.length > 0 || json.calendar)) setData(json); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  if (!root || !data) return null;
  return createPortal(
    <section id="recent-activity" aria-labelledby="recent-activity-title">
      <h2 id="recent-activity-title">Recent activity</h2>
      {data.calendar ? <Graph calendar={data.calendar} /> : null}
      {data.items.length > 0 ? <ul className="activity">{data.items.map((item) => <Item key={item.url} item={item} />)}</ul> : null}
      <p className="meta">Public GitHub activity, refreshed automatically.</p>
    </section>,
    root,
  );
}
