"use client";

import { useEffect, useState } from "react";
import { alerts, debates, NEEDED, SAMPLE_PHONE, VIEWS, type View } from "./content";

type Vote = "approve" | "reject";

/** The state behind all three previews. Nothing is sent anywhere. */
export function useDemo() {
  const [view, setViewState] = useState<View>("news");
  const [confirmed, setConfirmed] = useState<number[]>([]);
  const [votes, setVotes] = useState<Record<number, Vote>>({});
  const [phones, setPhones] = useState<string[]>([]);
  const [joined, setJoined] = useState<number[]>([]);

  // The view lives in the hash, so Back works and a view can be linked.
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      setViewState(VIEWS.find((v) => v.id === id)?.id ?? "news");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const toggle = <T,>(list: T[], item: T) =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  return {
    view,
    setView: (next: View) => {
      window.history.pushState(null, "", `#${next}`);
      setViewState(next);
      window.scrollTo({ top: 0 });
    },
    alerts: alerts.map((a) => {
      const mine = confirmed.includes(a.id);
      const count = a.confirmations + (mine ? 1 : 0);
      return { ...a, count, mine, sure: count >= NEEDED };
    }),
    confirm: (id: number) => setConfirmed((c) => toggle(c, id)),
    debates: debates.map((d) => {
      const mine = votes[d.id];
      return {
        ...d,
        mine,
        approve: d.approve + (mine === "approve" ? 1 : 0),
        reject: d.reject + (mine === "reject" ? 1 : 0),
      };
    }),
    vote: (id: number, v: Vote) =>
      setVotes(({ [id]: old, ...rest }) => (old === v ? rest : { ...rest, [id]: v })),
    phoneOf: (key: string) => (phones.includes(key) ? SAMPLE_PHONE : null),
    showPhone: (key: string) => setPhones((p) => [...p, key]),
    joined,
    join: (id: number) => setJoined((j) => toggle(j, id)),
  };
}

export type Demo = ReturnType<typeof useDemo>;

/** What the agent answers in the "send info" form. A stand-in for the real check. */
export function checkTopic(text: string): "short" | "off" | "alert" | "article" {
  const t = text.trim();
  if (t.length < 10) return "short";
  if (!/ski|snow|board|amirsoy|chimgan|chimyon|lift|trail|slope|chang|qor|trassa|лыж|сноу|амирс|трасс|снег/i.test(t))
    return "off";
  return /today|now|closed|bugun|hozir|yopiq|сегодня|сейчас|закры/i.test(t) ? "alert" : "article";
}
export const CHECK_TEXT = {
  short: "Write one full sentence, at least ten characters.",
  off: "The agent can't see skiing or snowboarding in this. Nothing was published.",
  alert: "On topic and urgent. It is public now as unconfirmed, 0 of 5.",
  article: "On topic. It is now in a 24-hour debate, where people approve or reject it.",
} as const;
