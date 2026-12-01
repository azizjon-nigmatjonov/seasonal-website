"use client";

import { clsx } from "clsx";
import { Check, Phone, X } from "lucide-react";
import { Fragment, useState } from "react";
import { GearArt, Portrait } from "../shared/art";
import {
  articles, gear, instructors, listings, NEEDED, news, prices, RESORT_PHONE, rides, som, trails, VIEWS,
} from "../shared/content";
import { CHECK_TEXT, checkTopic, useDemo, type Demo } from "../shared/use-demo";
import { TrailMap } from "./trail-map";
import s from "./linemap.module.css";

export function LineMap() {
  const demo = useDemo();
  const { view, setView } = demo;
  const [trail, setTrail] = useState<number | null>(null);
  const [panel, setPanel] = useState<"send" | "join" | null>(null);
  const withMap = view === "news" || view === "learn";
  const at = VIEWS.findIndex((v) => v.id === view);

  return (
    <div className={s.page}>
      <p className={s.sample}>Design preview. Trails, prices and places are real; people, posts and listings are samples.</p>
      <header className={s.bar}>
        <span className={s.word}>Seasonal</span>
        <nav className={s.nav} aria-label="Pages">
          <span className={s.navTrack} aria-hidden="true"><i style={{ width: `${(at / 3) * 100}%` }} /></span>
          {VIEWS.map((v) => (
            <button key={v.id} className={s.stop} aria-current={view === v.id ? "page" : undefined} onClick={() => setView(v.id)}>
              <span className={s.dot} aria-hidden="true" />
              {v.label}
            </button>
          ))}
        </nav>
        <div className={s.actions}>
          <button className={s.ghost} onClick={() => setPanel(panel === "join" ? null : "join")}>Join</button>
          <button className={s.solid} onClick={() => setPanel(panel === "send" ? null : "send")}>Send info</button>
        </div>
      </header>

      {panel === "send" && <SendInfo close={() => setPanel(null)} />}
      {panel === "join" && <Join close={() => setPanel(null)} />}

      <div className={clsx(s.body, withMap && s.split)}>
        {withMap && (
          <div className={s.mapWrap}>
            <TrailMap
              selected={trail}
              onSelect={setTrail}
              alertOn={demo.alerts.flatMap((a) => (a.line ? [a.line] : []))}
              closedTop
            />
            <p className={s.legend}>
              <span className={clsx(s.key, s.green)}>easiest</span>
              <span className={clsx(s.key, s.blue)}>more difficult</span>
              <span className={clsx(s.key, s.red)}>difficult</span>
              <span className={clsx(s.key, s.liftKey)}>lift</span>
              <span>Not to scale</span>
            </p>
          </div>
        )}
        <main className={s.main}>
          {view === "news" && <News demo={demo} trail={trail} clear={() => setTrail(null)} show={setTrail} />}
          {view === "articles" && <Articles demo={demo} />}
          {view === "learn" && <Learn demo={demo} trail={trail} show={setTrail} />}
          {view === "sale" && <Sale demo={demo} />}
        </main>
      </div>
    </div>
  );
}

function Bullet({ n }: { n: number }) {
  return <span className={clsx(s.num, s[trails[n - 1].level])}>{n}</span>;
}

/** Five stops: the train reaches the last one when the alert is confirmed. */
function Stops({ count }: { count: number }) {
  const c = Math.min(count, NEEDED);
  return (
    <span className={s.stops} role="img" aria-label={`${c} of ${NEEDED} confirmed`}>
      <span className={s.stopsTrack}><i style={{ width: `${((c - 0.5) / NEEDED) * 100}%` }} /></span>
      {Array.from({ length: NEEDED }, (_, i) => <span key={i} className={clsx(s.stopDot, i < c && s.stopOn)} />)}
    </span>
  );
}

function TrailCard({ n, close }: { n: number; close?: () => void }) {
  const t = trails[n - 1];
  return (
    <section className={s.trailCard} aria-live="polite">
      <div className={s.trailHead}>
        <Bullet n={n} />
        <h2 className={s.h1}>{t.name}</h2>
        {close && <button className={s.icon} aria-label="Close" onClick={close}><X size={22} aria-hidden /></button>}
      </div>
      <p>{t.text} {t.note}</p>
      <dl className={s.facts}>
        <div><dt>Length</dt><dd>{som(t.length_m)} m</dd></div>
        <div><dt>Drop</dt><dd>{t.drop_m} m</dd></div>
        <div><dt>Average gradient</dt><dd>{t.gradient_pct}%</dd></div>
      </dl>
    </section>
  );
}

function News({ demo, trail, clear, show }: { demo: Demo; trail: number | null; clear: () => void; show: (n: number) => void }) {
  return (
    <>
      {trail && <TrailCard n={trail} close={clear} />}
      <div className={s.head}>
        <h1 className={s.h1}>Service today</h1>
        <a className={s.phone} href="tel:+998712002290"><Phone size={18} aria-hidden /> {RESORT_PHONE}</a>
      </div>
      <ul className={s.service}>
        {demo.alerts.map((a) => (
          <li key={a.id} className={s.incident}>
            <div className={s.incidentLine}>
              {a.line ? (
                <button className={s.lineName} onClick={() => show(a.line!)}><Bullet n={a.line} /> {trails[a.line - 1].name}</button>
              ) : (
                <span className={s.lineName}><span className={clsx(s.num, s.liftNum)}>G</span> {a.lift}</span>
              )}
              <span className={s.when}>{a.ago}</span>
            </div>
            <h2 className={s.h2}>{a.title}</h2>
            <p>{a.text}</p>
            <div className={s.incidentFoot}>
              <div className={s.progress}>
                <Stops count={a.count} />
                <span>{a.sure ? `Confirmed by ${a.count} riders` : `Unconfirmed, ${a.count} of ${NEEDED}`}</span>
              </div>
              <button className={clsx(s.solid, a.mine && s.done)} aria-pressed={a.mine} onClick={() => demo.confirm(a.id)}>
                {a.mine ? <><Check size={18} aria-hidden /> Confirmed</> : "Confirm"}
              </button>
              <button className={s.text}>Complain</button>
            </div>
          </li>
        ))}
      </ul>

      <h2 className={s.h1}>Cars to the mountain</h2>
      <div className={s.tableWrap}>
        <table className={s.departures}>
          <thead><tr><th>Leaves</th><th>From</th><th className={s.n}>Free</th><th className={s.n}>So&apos;m</th><th><span className={s.srOnly}>Join</span></th></tr></thead>
          <tbody>
            {rides.map((r) => {
              const on = demo.joined.includes(r.id);
              return (
                <tr key={r.id}>
                  <td className={s.time}>{r.when}</td><td>{r.from}</td>
                  <td className={s.n}>{r.seats - (on ? 1 : 0)}</td><td className={s.n}>{som(r.share)}</td>
                  <td className={s.n}><button className={clsx(s.ghost, on && s.done)} aria-pressed={on} onClick={() => demo.join(r.id)}>{on ? "Joined" : "Join"}</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2 className={s.h1}>News</h2>
      <ul className={s.list}>
        {news.map((n) => (
          <li key={n.id}><span className={s.when}>{n.when}</span><div><h3>{n.title}</h3><p>{n.text}</p></div></li>
        ))}
      </ul>
    </>
  );
}

const ROUTE = ["Sent", "Agent check", "Debate", "Article"];

function Articles({ demo }: { demo: Demo }) {
  return (
    <div className={s.wide}>
      <h1 className={s.big}>On the way to becoming articles</h1>
      <ul className={s.routes}>
        {demo.debates.map((d) => {
          const total = d.approve + d.reject;
          return (
            <li key={d.id} className={s.route}>
              <div className={s.routeText}>
                <h2 className={s.h2}>{d.title}</h2>
                <p>{d.text}</p>
                <p className={s.soft}>{d.by}. The agent noted: {d.note.toLowerCase()}.</p>
              </div>
              <ol className={s.routeLine} aria-label="Progress">
                {ROUTE.map((name, i) => (
                  <Fragment key={name}>
                    <li className={clsx(i < 2 && s.passed, i === 2 && s.here)}>
                      <span className={s.routeDot} aria-hidden="true" />
                      {name}{i === 2 && <small>{d.left}</small>}
                    </li>
                  </Fragment>
                ))}
                <i className={s.routeFill} style={{ width: `${(100 / 3) * (2 + d.elapsed)}%` }} aria-hidden="true" />
              </ol>
              <div className={s.ballot} role="group" aria-label="Your vote">
                <button className={s.yes} aria-pressed={d.mine === "approve"} style={{ flexGrow: d.approve + 1.500 }} onClick={() => demo.vote(d.id, "approve")}>Approve <b>{d.approve}</b></button>
                <button className={s.no} aria-pressed={d.mine === "reject"} style={{ flexGrow: d.reject + 1.500 }} onClick={() => demo.vote(d.id, "reject")}>Reject <b>{d.reject}</b></button>
              </div>
              <p className={s.soft}>{total} votes. Needs {NEEDED} approvals and more approvals than rejections.</p>
            </li>
          );
        })}
      </ul>
      <h2 className={s.big}>Arrived</h2>
      <ul className={s.arrived}>
        {articles.map((a) => (
          <li key={a.id}><span className={s.when}>{a.tag}, {a.minutes} min</span><h3>{a.title}</h3><p>{a.summary}</p></li>
        ))}
      </ul>
    </div>
  );
}

function Learn({ demo, trail, show }: { demo: Demo; trail: number | null; show: (n: number | null) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const [kind, setKind] = useState<"ski" | "snowboard">("ski");
  return (
    <>
      {trail ? <TrailCard n={trail} close={() => show(null)} /> : (
        <section>
          <h1 className={s.h1}>Plan your first day</h1>
          <p className={s.soft}>Start on Oscar and its lanes. Papa is the first way down from the summit. Touch a line on the map to see it.</p>
          <div className={s.planLine}>
            {[1, 2, 6].map((n) => (
              <button key={n} className={s.lineName} onClick={() => show(n)}><Bullet n={n} /> {trails[n - 1].name}</button>
            ))}
          </div>
        </section>
      )}

      <h2 className={s.h1}>Instructors</h2>
      <ul className={s.crew}>
        {instructors.map((p) => {
          const key = `i${p.id}`;
          const phone = demo.phoneOf(key);
          const on = open === p.id;
          return (
            <li key={p.id} className={clsx(s.member, on && s.memberOn)}>
              <button className={s.memberHead} aria-expanded={on} onClick={() => setOpen(on ? null : p.id)}>
                <Portrait look={p.look} className={s.face} />
                <span><strong>{p.name}</strong><span className={s.soft}>{p.discipline}, {p.years} years. {p.languages}</span></span>
                <span className={s.n}><strong>{som(p.hourly)}</strong><span className={s.soft}>so&apos;m an hour</span></span>
                <span className={s.n}><strong>{p.stars}</strong><span className={s.soft}>{p.reviews} reviews</span></span>
                <span className={clsx(s.state, p.status === "busy" && s.stateBusy)}>{p.statusText}</span>
              </button>
              {on && (
                <div className={s.memberMore}>
                  <p>{p.about}</p>
                  <table className={s.departures}>
                    <tbody>{p.priceList.map(([w, c]) => <tr key={w}><td>{w}</td><td className={s.n}>{som(c)}</td></tr>)}</tbody>
                  </table>
                  {phone ? <a className={s.solid} href={`tel:${phone}`}>{phone}</a> : <button className={s.solid} onClick={() => demo.showPhone(key)}>Show phone</button>}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className={s.head}>
        <h2 className={s.h1}>What to take</h2>
        <div className={s.seg} role="group" aria-label="Discipline">
          {(["ski", "snowboard"] as const).map((k) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "ski" ? "Ski" : "Snowboard"}</button>)}
        </div>
      </div>
      <div className={s.tableWrap}>
        <table className={s.departures}>
          <tbody>
            {gear.filter((g) => g.for.includes(kind)).map((g) => (
              <tr key={g.slug}><td className={s.time}>{g.name.en}</td><td className={s.soft}>{g.tip}</td><td className={s.n}>{g.how === "own" ? "Bring" : g.how === "rent" ? "Rent" : "Buy"}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={s.soft}>Full rental at the resort: {som(prices.rental_adult.full_set.weekday)} so&apos;m on a weekday, season {prices.season}.</p>
    </>
  );
}

function Sale({ demo }: { demo: Demo }) {
  const [mode, setMode] = useState<"all" | "sale" | "rent">("all");
  const [open, setOpen] = useState<number | null>(1);
  const shown = listings.filter((l) => mode === "all" || l.mode === mode);
  return (
    <div className={s.wide}>
      <div className={s.head}>
        <h1 className={s.big}>Gear changing hands</h1>
        <div className={s.seg} role="group" aria-label="Show">
          {([["all", "All"], ["sale", "To buy"], ["rent", "To rent"]] as const).map(([id, label]) => <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>)}
        </div>
      </div>
      <ul className={s.boardRows}>
        {shown.map((l) => {
          const key = `l${l.id}`;
          const phone = demo.phoneOf(key);
          const on = open === l.id;
          return (
            <li key={l.id} className={clsx(s.item, on && s.itemOn)}>
              <button className={s.itemHead} aria-expanded={on} onClick={() => setOpen(on ? null : l.id)}>
                <GearArt art={l.art} className={s.thumb} />
                <span className={s.itemTitle}>{l.title}</span>
                <span className={s.itemSize}>{l.size}</span>
                <span className={s.itemPlace}>{l.place}</span>
                <span className={clsx(s.modeTag, l.mode === "rent" && s.modeRent)}>{l.mode === "rent" ? "Rent" : "Sale"}</span>
                <span className={s.itemPrice}>{som(l.price)}<small> so&apos;m{l.mode === "rent" && " a day"}</small></span>
              </button>
              {on && (
                <div className={s.itemMore}>
                  <GearArt art={l.art} className={s.bigArt} />
                  <div>
                    <p>{l.condition}. {l.size}. From {l.by}, {l.place}.</p>
                    <p className={s.soft}>Meet, check the edges and the base, then pay. Seasonal takes no commission.</p>
                    {phone ? <a className={s.solid} href={`tel:${phone}`}>{phone}</a> : <button className={s.solid} onClick={() => demo.showPhone(key)}>Show phone</button>}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SendInfo({ close }: { close: () => void }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof checkTopic> | null>(null);
  return (
    <form className={s.drawer} onSubmit={(e) => { e.preventDefault(); setResult(checkTopic(text)); }}>
      <label htmlFor="info" className={s.h2}>What did you see?</label>
      <textarea id="info" autoFocus rows={2} value={text} placeholder="Amirsoy is closed today because of wind" onChange={(e) => { setText(e.target.value); setResult(null); }} />
      <p role="status">{result ? CHECK_TEXT[result] : "No account needed. The agent checks the topic, people check the truth."}</p>
      <div className={s.drawerFoot}><button className={s.solid}>Send</button><button type="button" className={s.ghost} onClick={close}>Close</button></div>
    </form>
  );
}

function Join({ close }: { close: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <form className={s.drawer} onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      {done ? (
        <p>Your recovery code: <b>SAMPLE-4F7K-29QD</b>. Keep it: it brings the password back.</p>
      ) : (
        <div className={s.two}>
          <label>Username<input required minLength={3} autoFocus autoComplete="off" /></label>
          <label>Password<input required minLength={8} type="password" autoComplete="off" /></label>
        </div>
      )}
      <div className={s.drawerFoot}>{!done && <button className={s.solid}>Join</button>}<button type="button" className={s.ghost} onClick={close}>Close</button></div>
    </form>
  );
}
