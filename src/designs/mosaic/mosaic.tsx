"use client";

import { clsx } from "clsx";
import { Check, Phone, X } from "lucide-react";
import { useState } from "react";
import { GearArt, Portrait, Stars } from "../shared/art";
import {
  articles, gear, instructors, listings, NEEDED, news, prices, RESORT_PHONE, rides, som, trails, VIEWS, type View,
} from "../shared/content";
import { CHECK_TEXT, checkTopic, useDemo, type Demo } from "../shared/use-demo";
import { Pattern, Rosette, type PatternKind } from "./pattern";
import s from "./mosaic.module.css";

const NAV: Record<View, PatternKind> = { news: "star", articles: "quarter", learn: "peak", sale: "ikat" };

export function Mosaic() {
  const demo = useDemo();
  const { view, setView } = demo;
  const [panel, setPanel] = useState<"send" | "join" | null>(null);
  return (
    <div className={s.page}>
      <p className={s.sample}>Design preview. Trails, prices and places are real; people, posts and listings are samples.</p>
      <header className={s.wall}>
        <div className={s.brand}>
          <Pattern kind={NAV[view]} className={s.fill} />
          <span className={s.word}>Seasonal</span>
        </div>
        <nav className={s.nav} aria-label="Pages">
          {VIEWS.map((v) => (
            <button key={v.id} className={clsx(s.navTile, s[`nav_${v.id}`])} aria-current={view === v.id ? "page" : undefined} onClick={() => setView(v.id)}>
              <span className={s.navArt}><Pattern kind={NAV[v.id]} className={s.fill} scale={0.5} /></span>
              <span className={s.navLabel}>{v.label}</span>
            </button>
          ))}
        </nav>
        <div className={s.actions}>
          <button className={s.act} onClick={() => setPanel(panel === "send" ? null : "send")}>Send info</button>
          <button className={clsx(s.act, s.actJoin)} onClick={() => setPanel(panel === "join" ? null : "join")}>Join</button>
        </div>
      </header>

      {panel === "send" && <SendInfo close={() => setPanel(null)} />}
      {panel === "join" && <Join close={() => setPanel(null)} />}

      <main className={s.main}>
        {view === "news" && <News demo={demo} go={setView} />}
        {view === "articles" && <Articles demo={demo} />}
        {view === "learn" && <Learn demo={demo} />}
        {view === "sale" && <Sale demo={demo} />}
      </main>
    </div>
  );
}

function News({ demo, go }: { demo: Demo; go: (v: View) => void }) {
  const [first, second] = demo.alerts;
  const pick = listings[0];
  return (
    <div className={s.grid}>
      {[first, second].map((a, i) => (
        <article key={a.id} className={clsx(s.tile, i === 0 ? s.alertBig : s.alertSmall)}>
          <div className={s.alertText}>
            <h1 className={s.alertTitle}>{a.title}</h1>
            <p>{a.text}</p>
            <p>{a.line ? `${a.line} ${trails[a.line - 1].name}` : a.lift}, {a.by}, {a.ago}</p>
          </div>
          <div className={s.alertVote}>
            <Rosette count={a.count} className={s.rosette} petal={s.petal} />
            <div>
              <p className={s.strong}>{a.sure ? `Confirmed by ${a.count}` : `Unconfirmed, ${a.count} of ${NEEDED}`}</p>
              <button className={s.btn} aria-pressed={a.mine} onClick={() => demo.confirm(a.id)}>
                {a.mine ? <><Check size={18} aria-hidden /> You confirmed</> : "It is true"}
              </button>
              <button className={s.quiet}>Complain</button>
            </div>
          </div>
        </article>
      ))}

      <section className={clsx(s.tile, s.rides)}>
        <h2 className={s.h2}>Seats to Amirsoy</h2>
        <ul>
          {rides.map((r) => {
            const on = demo.joined.includes(r.id);
            return (
              <li key={r.id}>
                <span><strong>{r.when}</strong>{r.from}. {r.seats - (on ? 1 : 0)} free, {som(r.share)} so&apos;m</span>
                <button className={s.btn} aria-pressed={on} onClick={() => demo.join(r.id)}>{on ? "Joined" : "Join"}</button>
              </li>
            );
          })}
        </ul>
      </section>

      <a className={clsx(s.tile, s.callTile)} href="tel:+998712002290">
        <Pattern kind="peak" className={s.fill} />
        <span className={s.callPlate}><Phone size={20} aria-hidden /> Ask the resort<b>{RESORT_PHONE}</b></span>
      </a>

      <button className={clsx(s.tile, s.pickTile)} onClick={() => go("sale")}>
        <Pattern kind="ikat" className={s.fill} />
        <GearArt art={pick.art} className={s.pickArt} />
        <span className={s.plate}><b>{som(pick.price)} so&apos;m</b>{pick.title}, {pick.size}</span>
      </button>

      <section className={clsx(s.tile, s.newsTile)}>
        <h2 className={s.h2}>News</h2>
        <ul className={s.newsList}>
          {news.map((n) => <li key={n.id}><h3>{n.title}</h3><p>{n.text}</p><span>{n.when}, {n.by}</span></li>)}
        </ul>
      </section>
    </div>
  );
}

function Articles({ demo }: { demo: Demo }) {
  return (
    <>
      <div className={s.intro}>
        <h1 className={s.h1}>You decide what is true</h1>
        <p>A post needs five approvals in a day, and more approvals than rejections.</p>
      </div>
      <div className={s.debates}>
        {demo.debates.map((d) => (
          <article key={d.id} className={s.debate}>
            <div className={s.debateText}>
              <h2 className={s.h2}>{d.title}</h2>
              <p>{d.text}</p>
              <p className={s.small}>{d.by}, {d.left}. The agent noted: {d.note.toLowerCase()}.</p>
            </div>
            <div className={s.share} role="group" aria-label="Your vote">
              <button className={s.yes} aria-pressed={d.mine === "approve"} style={{ flexGrow: d.approve + 1 }} onClick={() => demo.vote(d.id, "approve")}><b>{d.approve}</b>Approve</button>
              <button className={s.no} aria-pressed={d.mine === "reject"} style={{ flexGrow: d.reject + 1 }} onClick={() => demo.vote(d.id, "reject")}><b>{d.reject}</b>Reject</button>
            </div>
          </article>
        ))}
      </div>
      <h2 className={s.h1}>Approved by riders</h2>
      <ul className={s.articles}>
        {articles.map((a, i) => (
          <li key={a.id} className={s[`art${i + 1}`]}>
            <div className={s.artBand}><Pattern kind={(["quarter", "peak", "star", "ikat"] as const)[i]} className={s.fill} scale={0.8} /></div>
            <div className={s.artText}><h3>{a.title}</h3><p>{a.summary}</p><span>{a.tag}, {a.minutes} min</span></div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Learn({ demo }: { demo: Demo }) {
  const [open, setOpen] = useState<number | null>(null);
  const [trail, setTrail] = useState(1);
  const [kind, setKind] = useState<"ski" | "snowboard">("ski");
  const t = trails[trail - 1];
  const shown = instructors.find((p) => p.id === open);
  return (
    <>
      <div className={s.intro}><h1 className={s.h1}>Who can teach me?</h1><p>Riders who teach. You call them, they set the price, nobody takes a share.</p></div>
      <ul className={s.faces}>
        {instructors.map((p) => (
          <li key={p.id}>
            <button className={s.faceTile} aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>
              <Portrait look={p.look} className={s.face} />
              <span className={s.facePlate}>
                <strong>{p.name}</strong>
                <span>{p.discipline}, {p.years} years</span>
                <span className={s.faceLine}><b>{som(p.hourly)} so&apos;m / h</b><span className={s.stars}><Stars value={p.stars} className={s.star} />{p.stars}</span></span>
                <span className={clsx(s.status, p.status === "busy" && s.busy)}>{p.statusText}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {shown && (
        <section className={s.detail} aria-live="polite">
          <div><h2 className={s.h2}>{shown.name}</h2><p>{shown.about} {shown.languages}. {shown.reviews} reviews.</p>
            {demo.phoneOf(`i${shown.id}`)
              ? <a className={clsx(s.btn, s.btnInk)} href={`tel:${demo.phoneOf(`i${shown.id}`)}`}><Phone size={18} aria-hidden /> {demo.phoneOf(`i${shown.id}`)}</a>
              : <button className={clsx(s.btn, s.btnInk)} onClick={() => demo.showPhone(`i${shown.id}`)}><Phone size={18} aria-hidden /> Show phone</button>}
          </div>
          <table className={s.table}><tbody>{shown.priceList.map(([w, c]) => <tr key={w}><th scope="row">{w}</th><td>{som(c)} so&apos;m</td></tr>)}</tbody></table>
        </section>
      )}

      <h2 className={s.h1}>Ten trails, to scale</h2>
      <div className={s.trails} role="group" aria-label="Trails">
        {trails.map((x) => (
          <button key={x.number} className={clsx(s.trail, s[`lv_${x.level}`])} aria-pressed={trail === x.number} onClick={() => setTrail(x.number)}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={`M0 ${100 - Math.max(5, (x.gradient_pct / 42) * 100)} 100 100H0Z`} /></svg>
            <span><b>{x.number}</b>{x.name}</span>
          </button>
        ))}
      </div>
      <p className={s.trailText}><strong>{t.number} {t.name}.</strong> {t.text} {som(t.length_m)} m long, {t.drop_m} m down, {t.gradient_pct}% on average. {t.note}</p>

      <div className={s.gearHead}>
        <h2 className={s.h1}>What to take</h2>
        <div className={s.seg} role="group" aria-label="Discipline">
          {(["ski", "snowboard"] as const).map((k) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "ski" ? "Ski" : "Snowboard"}</button>)}
        </div>
      </div>
      <div className={s.gear}>
        {([["rent", "Rent"], ["buy", "Buy"], ["own", "Bring"]] as const).map(([how, label]) => (
          <section key={how} className={s[`gear_${how}`]}>
            <h3 className={s.h2}>{label}</h3>
            <ul>{gear.filter((g) => g.how === how && g.for.includes(kind)).map((g) => <li key={g.slug}><strong>{g.name.en}</strong>{g.tip}</li>)}</ul>
            {how === "rent" && <p>A full set at the resort is {som(prices.rental_adult.full_set.weekday)} so&apos;m on a weekday, season {prices.season}.</p>}
          </section>
        ))}
      </div>
    </>
  );
}

const BACK: PatternKind[] = ["ikat", "peak", "quarter", "star"];

function Sale({ demo }: { demo: Demo }) {
  const [mode, setMode] = useState<"all" | "sale" | "rent">("all");
  const shown = listings.filter((l) => mode === "all" || l.mode === mode);
  return (
    <>
      <div className={s.gearHead}>
        <h1 className={s.h1}>Bazaar</h1>
        <div className={s.seg} role="group" aria-label="Show">
          {([["all", "All"], ["sale", "To buy"], ["rent", "To rent"]] as const).map(([id, label]) => <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>)}
        </div>
      </div>
      <ul className={s.bazaar}>
        {shown.map((l, i) => {
          const key = `l${l.id}`;
          const phone = demo.phoneOf(key);
          return (
            <li key={l.id} className={clsx(s.good, s[`mood${(l.id % 4) + 1}`], i === 0 && s.goodBig)}>
              <div className={s.stage}><Pattern kind={BACK[l.id % 4]} className={s.fill} scale={i === 0 ? 1.600 : 1} /><GearArt art={l.art} className={s.goodArt} /></div>
              <div className={s.goodText}>
                <b className={s.price}>{som(l.price)} <span>so&apos;m{l.mode === "rent" && " a day"}</span></b>
                <h2>{l.title}</h2>
                <p>{l.size}. {l.condition}. {l.place}, {l.by}</p>
                {phone ? <a className={s.btn} href={`tel:${phone}`}>{phone}</a> : <button className={s.btn} onClick={() => demo.showPhone(key)}>Show phone</button>}
              </div>
            </li>
          );
        })}
        <li className={s.sell}><h2 className={s.h2}>Sell or rent out yours</h2><p>Say it in one sentence. The agent fills the form, you check it.</p><button className={s.btn}>Add gear</button></li>
      </ul>
    </>
  );
}

function SendInfo({ close }: { close: () => void }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof checkTopic> | null>(null);
  return (
    <form className={s.panel} onSubmit={(e) => { e.preventDefault(); setResult(checkTopic(text)); }}>
      <label htmlFor="info" className={s.h2}>What did you see?</label>
      <textarea id="info" rows={2} autoFocus value={text} placeholder="Amirsoy is closed today because of wind" onChange={(e) => { setText(e.target.value); setResult(null); }} />
      <p role="status">{result ? CHECK_TEXT[result] : "No account needed. The agent checks the topic, people check the truth."}</p>
      <div className={s.panelFoot}><button className={clsx(s.btn, s.btnInk)}>Send</button><button type="button" className={s.icon} aria-label="Close" onClick={close}><X size={22} aria-hidden /></button></div>
    </form>
  );
}

function Join({ close }: { close: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <form className={s.panel} onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      {done ? <p>Your recovery code: <b>SAMPLE-4F7K-29QD</b>. Keep it: it brings the password back.</p> : (
        <div className={s.two}>
          <label>Username<input required minLength={3} autoFocus autoComplete="off" /></label>
          <label>Password<input required minLength={8} type="password" autoComplete="off" /></label>
        </div>
      )}
      <div className={s.panelFoot}>{!done && <button className={clsx(s.btn, s.btnInk)}>Join</button>}<button type="button" className={s.icon} aria-label="Close" onClick={close}><X size={22} aria-hidden /></button></div>
    </form>
  );
}
