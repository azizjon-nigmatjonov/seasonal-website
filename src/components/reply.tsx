import type { ReactNode } from "react";
import s from "@/styles/sign.module.css";
import { Link } from "./ui";

/** Bold and links to our own pages. Any other address stays plain text: a model may repeat one that a stranger wrote. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, n) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(part);
    if (bold) return <b key={n}>{bold[1]}</b>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (!link) return part;
    const own = /^\/(?![/\\])/.test(link[2]);
    return own ? <Link key={n} className={s.inline} href={link[2]}>{link[1].replaceAll("**", "")}</Link> : `${link[1]} (${link[2]})`;
  });
}

/** The agent's answer: paragraphs, lists, bold, links. Never HTML. */
export function Reply({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n")) {
    const item = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    const last = blocks.at(-1);
    if (!line.trim()) { blocks.push({ list: false, lines: [] }); continue; }
    const value = item ? item[1] : line.replace(/^#+\s*/, "");
    if (last && last.list === !!item && last.lines.length) last.lines.push(value);
    else blocks.push({ list: !!item, lines: [value] });
  }
  return (
    <div className={s.reply}>
      {blocks.filter((b) => b.lines.length).map((b, n) => b.list
        ? <ul key={n}>{b.lines.map((l, i) => <li key={i}>{inline(l)}</li>)}</ul>
        : b.lines.map((l, i) => <p key={`${n}-${i}`}>{inline(l)}</p>))}
    </div>
  );
}
