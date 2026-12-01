"use client";

import { clsx } from "clsx";
import { Check, ChevronDown, MapPin, Phone, Send, X } from "lucide-react";
import { useState } from "react";
import { GearArt, Portrait, Stars } from "../shared/art";
import {
  articles, gear, instructors, listings, NEEDED, news, prices, RESORT_PHONE, rides, som, trails, VIEWS,
  type Trail,
} from "../shared/content";
import { CHECK_TEXT, checkTopic, useDemo, type Demo } from "../shared/use-demo";
import s from "./signpost.module.css";

export function Signpost() {
  const demo = useDemo();
  const [sending, setSending] = useState(false);
  const { view, setView } = demo;

  return (
    <div className={s.page}>
      <p className={s.sample}>
        Design preview. Trails, prices and places are real; people, posts and listings are samples.
      </p>
      <div className={s.frame}>
        <header className={s.post}>
          <a className={s.word} href="#news" onClick={(e) => { e.preventDefault(); setView("news"); }}>
            Seasonal
          </a>
          <nav className={s.plates} aria-label="Pages">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                className={s.plate}
                aria-current={view === v.id ? "page" : undefined}
                onClick={() => setView(v.id)}
              >
                {v.label}
              </button>
            ))}
          </nav>
          <button className={s.send} onClick={() => setSending(true)}>
            <Send size={20} aria-hidden /> Send info
          </button>
          <Join />
        </header>

        <main className={s.main}>
          {sending && <SendInfo close={() => setSending(false)} />}
          {view === "news" && <News demo={demo} />}
          {view === "articles" && <Articles demo={demo} />}
          {view === "learn" && <Learn demo={demo} />}
          {view === "sale" && <Sale demo={demo} />}
        </main>

        {(view === "news" || view === "articles") && (
          <aside className={s.side} aria-label="Trails">
            <h2 className={s.h2}>Trails</h2>
            <TrailBoard />
          </aside>
        )}
      </div>
    </div>
  );
}

/* --- pieces --- */

function Disc({ t, big }: { t: Pick<Trail, "number" | "level">; big?: boolean }) {
  return <span className={clsx(s.disc, s[t.level], big && s.discBig)}>{t.number}</span>;
}

function Pictogram({ kind }: { kind: "closed" | "ice" | "queue" }) {
  if (kind === "closed")
    return (
      <svg viewBox="0 0 96 96" className={s.picto} role="img" aria-label="Closed">
        <circle cx="48" cy="48" r="44" fill="var(--red)" />
        <rect x="20" y="39" width="56" height="18" rx="3" fill="#fff" />
      </svg>
    );
  return (
    <svg viewBox="0 0 96 96" className={s.picto} role="img" aria-label="Danger: ice">
      <rect x="18" y="18" width="60" height="60" rx="6" transform="rotate(45 48 48)" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="4" />
      <path d="M48 26v44M29 37l38 22M67 37 29 59M42 30l6 6 6-6M42 66l6-6 6 6" stroke="var(--ink)" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Five piste poles: each confirmation plants one. */
function Poles({ count }: { count: number }) {
  return (
    <span className={s.poles} role="img" aria-label={`${Math.min(count, NEEDED)} of ${NEEDED} confirmed`}>
      {Array.from({ length: NEEDED }, (_, i) => (
        <span key={i} className={clsx(s.pole, i < count && s.planted)} />
      ))}
    </span>
  );
}

function News({ demo }: { demo: Demo }) {
  return (
    <>
      <div className={s.top}>
        <h1 className={s.h1}>Amirsoy now</h1>
        <a className={s.call} href="tel:+998712002290">
          <Phone size={18} aria-hidden /> {RESORT_PHONE}
        </a>
      </div>
      <ul className={s.alerts}>
        {demo.alerts.map((a) => (
          <li key={a.id} className={s.alert}>
            <Pictogram kind={a.kind} />
            <div className={s.alertBody}>
              <h2 className={s.alertTitle}>{a.title}</h2>
              <p>{a.text}</p>
              <p className={s.meta}>
                {a.line ? <Disc t={trails[a.line - 1]} /> : null}
                {a.line ? trails[a.line - 1].name : a.lift}, {a.by}, {a.ago}
              </p>
            </div>
            <div className={s.alertVote}>
              <Poles count={a.count} />
              <span className={s.count}>
                {a.sure ? `Confirmed by ${a.count}` : `Unconfirmed, ${a.count} of ${NEEDED}`}
              </span>
              <button className={clsx(s.btn, a.mine && s.btnOn)} aria-pressed={a.mine} onClick={() => demo.confirm(a.id)}>
                {a.mine ? <><Check size={20} aria-hidden /> You confirmed</> : "It is true"}
              </button>
              <button className={s.link}>Complain</button>
            </div>
          </li>
        ))}
      </ul>

      <section className={s.block}>
        <h2 className={s.h2}>Seats to Amirsoy</h2>
        <ul className={s.rides}>
          {rides.map((r) => {
            const on = demo.joined.includes(r.id);
            return (
              <li key={r.id} className={s.ride}>
                <span className={s.rideWhen}>{r.when}</span>
                <span className={s.rideFrom}>{r.from}<small>{r.by}, {r.seats - (on ? 1 : 0)} free</small></span>
                <span className={s.ridePrice}>{som(r.share)} so&apos;m</span>
                <button className={clsx(s.btn, s.btnLine, on && s.btnOn)} aria-pressed={on} onClick={() => demo.join(r.id)}>
                  {on ? "Joined" : "Join"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.block}>
        <h2 className={s.h2}>News</h2>
        <ul className={s.rows}>
          {news.map((n) => (
            <li key={n.id} className={s.row}>
              <span className={s.date}>{n.when}</span>
              <div><h3>{n.title}</h3><p>{n.text}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Articles({ demo }: { demo: Demo }) {
  return (
    <>
      <h1 className={s.h1}>Which way?</h1>
      <p className={s.lead}>Riders decide what becomes an article. Five approvals in a day, and more than the rejections.</p>
      <ul className={s.forks}>
        {demo.debates.map((d) => (
          <li key={d.id} className={s.fork}>
            <div>
              <h2 className={s.alertTitle}>{d.title}</h2>
              <p>{d.text}</p>
              <p className={s.meta}>{d.by}, {d.left}. The agent noted: {d.note.toLowerCase()}.</p>
            </div>
            <div className={s.cross} role="group" aria-label="Your vote">
              <button className={clsx(s.arm, s.armYes)} aria-pressed={d.mine === "approve"} onClick={() => demo.vote(d.id, "approve")}>
                <b>{d.approve}</b> Approve
              </button>
              <button className={clsx(s.arm, s.armNo)} aria-pressed={d.mine === "reject"} onClick={() => demo.vote(d.id, "reject")}>
                Reject <b>{d.reject}</b>
              </button>
            </div>
          </li>
        ))}
      </ul>
      <section className={s.block}>
        <h2 className={s.h2}>Approved</h2>
        <ul className={s.rows}>
          {articles.map((a) => (
            <li key={a.id} className={s.row}>
              <span className={s.date}>{a.tag}</span>
              <div><h3>{a.title}</h3><p>{a.summary}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function TrailBoard({ open: wide }: { open?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const longest = 3550;
  return (
    <ol className={clsx(s.board, wide && s.boardWide)}>
      {trails.map((t) => (
        <li key={t.number}>
          <button className={s.trail} aria-expanded={open === t.number} onClick={() => setOpen(open === t.number ? null : t.number)}>
            <Disc t={t} />
            <span className={s.trailName}>{t.name}</span>
            <svg className={clsx(s.slope, s[`${t.level}Line`])} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
              <path d={`M0 1 L${(t.length_m / longest) * 100} ${1 + (t.drop_m / 637) * 17}`} vectorEffect="non-scaling-stroke" />
            </svg>
            <span className={s.trailLen}>{som(t.length_m)} m</span>
          </button>
          {open === t.number && (
            <p className={s.trailText}>
              {t.text} Drop {t.drop_m} m, {t.gradient_pct}% on average. {t.note}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

function Learn({ demo }: { demo: Demo }) {
  const [open, setOpen] = useState<number | null>(1);
  const [kind, setKind] = useState<"ski" | "snowboard">("ski");
  const first = prices.ski_pass.training_day_adult.weekday + prices.rental_adult.full_set.weekday + prices.ski_academy.group_2h_per_person.weekday;
  return (
    <>
      <h1 className={s.h1}>First time up</h1>
      <p className={s.lead}>
        A first weekday costs about {som(first)} so&apos;m: training pass, full rental and a two-hour group lesson. Season {prices.season} prices.
      </p>

      <section className={s.block}>
        <h2 className={s.h2}>Instructors</h2>
        <ul className={s.people}>
          {instructors.map((p) => {
            const key = `i${p.id}`;
            const phone = demo.phoneOf(key);
            const on = open === p.id;
            return (
              <li key={p.id} className={clsx(s.person, on && s.personOpen)}>
                <button className={s.personHead} aria-expanded={on} onClick={() => setOpen(on ? null : p.id)}>
                  <Portrait look={p.look} className={s.face} />
                  <span className={s.personName}>
                    <strong>{p.name}</strong>
                    <span>{p.discipline}. {p.years} years. {p.languages}.</span>
                    <span className={clsx(s.status, p.status === "busy" && s.busy)}>{p.statusText}</span>
                  </span>
                  <span className={s.personPrice}>
                    <b>{som(p.hourly)}</b>
                    <span>so&apos;m an hour</span>
                    <span className={s.stars}><Stars value={p.stars} className={s.star} />{p.stars} ({p.reviews})</span>
                  </span>
                  <ChevronDown className={s.chev} size={22} aria-hidden />
                </button>
                {on && (
                  <div className={s.personMore}>
                    <p>{p.about}</p>
                    <table className={s.table}>
                      <tbody>
                        {p.priceList.map(([what, cost]) => (
                          <tr key={what}><th scope="row">{what}</th><td>{som(cost)} so&apos;m</td></tr>
                        ))}
                      </tbody>
                    </table>
                    {phone
                      ? <a className={s.btn} href={`tel:${phone}`}><Phone size={20} aria-hidden /> {phone}</a>
                      : <button className={s.btn} onClick={() => demo.showPhone(key)}><Phone size={20} aria-hidden /> Show phone</button>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.block}>
        <h2 className={s.h2}>Trails</h2>
        <TrailBoard open />
      </section>

      <section className={s.block}>
        <div className={s.blockHead}>
          <h2 className={s.h2}>What to take</h2>
          <div className={s.tabs} role="group" aria-label="Discipline">
            {(["ski", "snowboard"] as const).map((k) => (
              <button key={k} className={s.tab} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "ski" ? "Ski" : "Snowboard"}</button>
            ))}
          </div>
        </div>
        <table className={clsx(s.table, s.gearTable)}>
          <tbody>
            {gear.filter((g) => g.for.includes(kind)).map((g) => (
              <tr key={g.slug}>
                <th scope="row">{g.name.en}</th>
                <td>{g.tip}</td>
                <td><span className={clsx(s.how, s[`how_${g.how}`])}>{g.how === "own" ? "bring" : g.how}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function Sale({ demo }: { demo: Demo }) {
  const [mode, setMode] = useState<"all" | "sale" | "rent">("all");
  const shown = listings.filter((l) => mode === "all" || l.mode === mode);
  return (
    <>
      <div className={s.top}>
        <h1 className={s.h1}>The rack</h1>
        <div className={s.tabs} role="group" aria-label="Show">
          {([["all", "All"], ["sale", "To buy"], ["rent", "To rent"]] as const).map(([id, label]) => (
            <button key={id} className={s.tab} aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>
          ))}
        </div>
      </div>
      <p className={s.lead}>Gear from riders to riders. No shop, no commission.</p>
      <ul className={s.rack}>
        {shown.map((l) => {
          const key = `l${l.id}`;
          const phone = demo.phoneOf(key);
          return (
            <li key={l.id} className={s.hang}>
              <div className={s.hook}><GearArt art={l.art} className={s.art} /></div>
              <div className={s.tag}>
                <b className={s.tagPrice}>{som(l.price)} <span>so&apos;m{l.mode === "rent" && " a day"}</span></b>
                <h2 className={s.tagTitle}>{l.title}</h2>
                <p className={s.meta}>{l.size}. {l.condition}.</p>
                <p className={s.meta}><MapPin size={15} aria-hidden /> {l.place}, {l.by}</p>
                {phone
                  ? <a className={clsx(s.btn, s.btnLine)} href={`tel:${phone}`}>{phone}</a>
                  : <button className={clsx(s.btn, s.btnLine)} onClick={() => demo.showPhone(key)}>Show phone</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function SendInfo({ close }: { close: () => void }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof checkTopic> | null>(null);
  return (
    <form className={s.form} onSubmit={(e) => { e.preventDefault(); setResult(checkTopic(text)); }}>
      <div className={s.formHead}>
        <h2 className={s.h2}>What did you see?</h2>
        <button type="button" className={s.icon} aria-label="Close" onClick={close}><X size={24} aria-hidden /></button>
      </div>
      <label className={s.srOnly} htmlFor="info">Your info</label>
      <textarea id="info" autoFocus rows={3} className={s.input} value={text} placeholder="Amirsoy is closed today because of wind" onChange={(e) => { setText(e.target.value); setResult(null); }} />
      <div className={s.formFoot}>
        <button className={s.btn}>Send</button>
        <p role="status">{result ? CHECK_TEXT[result] : "No account needed. The agent checks the topic, people check the truth."}</p>
      </div>
    </form>
  );
}

function Join() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  if (done) return <p className={s.joined}>Your recovery code: <b>SAMPLE-4F7K-29QD</b>. Keep it: it brings the password back.</p>;
  if (!open) return <button className={s.join} onClick={() => setOpen(true)}>Join to vote</button>;
  return (
    <form className={s.joinForm} onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      <label>Username<input className={s.input} name="username" required minLength={3} autoFocus autoComplete="off" /></label>
      <label>Password<input className={s.input} name="password" type="password" required minLength={8} autoComplete="off" /></label>
      <button className={s.btn}>Join</button>
    </form>
  );
}
