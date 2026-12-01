"use client";

import { clsx } from "clsx";
import { BadgeCheck, Check, ChevronDown, MapPin, Phone, Plus, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "use-intl";
import gearJson from "@/data/gear.json";
import placesJson from "@/data/places.json";
import pricesJson from "@/data/prices.json";
import { api } from "@/lib/api/client";
import { useInstructor, useInstructors, useMe, useMyInstructor, useReviews } from "@/lib/api/queries";
import type { Availability, Discipline, Instructor, Lang, MyProfile, PriceRow, Review, User } from "@/lib/api/types";
import { ago, phoneText, som } from "@/lib/format";
import type { Messages } from "@/lib/i18n/messages";
import { photoForm } from "@/lib/photo";
import s from "@/styles/sign.module.css";
import { Portrait, Star } from "./art";
import { TrailBoard } from "./signs";
import { Back, Complain, ContactButton, ErrorLine, Failed, Field, Link, Loading, NeedAccount, PhotoInput, PriceInput, Share, SureButton, useMember } from "./ui";

type GearItem = { slug: keyof Messages["tip"]; name: Record<Lang, string>; for: Discipline[]; how: "rent" | "buy" | "own" };
type Place = { slug: keyof Messages["place"]; name: string; kinds: ("rent" | "buy" | "repair")[]; where: string; phone: string | null; telegram?: string | null };
const gear = gearJson as GearItem[];
const places = placesJson as Place[];
const prices = pricesJson.amirsoy;

const firstDay = (day: "weekday" | "weekend") =>
  som(prices.ski_pass.training_day_adult[day] + prices.rental_adult.full_set[day] + prices.ski_academy.group_2h_per_person[day]);
const STEPS = ["evening", "rent", "lesson", "stop", "turn", "up", "rules"] as const;

export function LearnView() {
  const t = useTranslations("learn");
  const tips = useTranslations("tip");
  const about = useTranslations("place");
  const locale = useLocale();
  const [kind, setKind] = useState<Discipline>("ski");
  return (
    <>
      <h1 className={s.h1}>{t("title")}</h1>
      <p className={s.lead}>{t("lead", { weekday: firstDay("weekday"), weekend: firstDay("weekend") })} {t("season", { season: prices.season })}</p>

      <section className={s.block}>
        <div className={s.blockHead}><h2 className={s.h2}>{t("steps")}</h2></div>
        <div className={s.steps}>
          {STEPS.map((k, i) => (
            <details key={k} className={s.step} open={i === 0}>
              <summary>{t(`step.${k}.t`)}<ChevronDown size={24} aria-hidden /></summary>
              <p>{t(`step.${k}.d`)}</p>
            </details>
          ))}
        </div>
      </section>

      <InstructorList />

      <section className={s.block}>
        <div className={s.blockHead}><h2 className={s.h2}>{t("trails")}</h2></div>
        <TrailBoard wide />
      </section>

      <section className={s.block}>
        <div className={s.blockHead}>
          <h2 className={s.h2}>{t("gear")}</h2>
          <div className={s.tabs} role="group" aria-label={t("gear")}>
            {(["ski", "snowboard"] as const).map((k) => <button key={k} className={s.chip} aria-pressed={kind === k} onClick={() => setKind(k)}>{t(k)}</button>)}
          </div>
        </div>
        <ul className={s.gear}>
          {gear.filter((g) => g.for.includes(kind)).map((g) => (
            <li key={g.slug}><strong>{g.name[locale]}</strong><span className={clsx(s.how, s[`how_${g.how}`])}>{t(`how.${g.how}`)}</span><p>{tips(g.slug)}</p></li>
          ))}
        </ul>
      </section>

      <section className={s.block}>
        <div className={s.blockHead}><h2 className={s.h2}>{t("places")}</h2></div>
        <div className={s.rows}>
          {places.map((p) => (
            <div key={p.slug} className={s.row}>
              <span className={s.date}>{p.name}</span>
              <div>
                <p>{about(p.slug)}</p>
                <div className={s.actions}>
                  <span className={s.meta}><MapPin size={16} aria-hidden /> {p.where}</span>
                  {p.kinds.map((k) => <span key={k} className={clsx(s.how, s[`how_${k}`])}>{t(`kinds.${k}`)}</span>)}
                  {p.phone && <a className={s.link} href={`tel:${p.phone}`}><Phone size={18} aria-hidden /> {phoneText(p.phone)}</a>}
                  {p.telegram && <a className={s.link} href={`https://t.me/${p.telegram}`} rel="noopener"><Send size={18} aria-hidden /> Telegram</a>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Status({ value }: { value: Availability }) {
  const t = useTranslations("instructor.status");
  return <span className={clsx(s.status, value === "busy" && s.busy, value === "off_season" && s.off)}>{t(value)}</span>;
}

function Rating({ i }: { i: Pick<Instructor, "rating" | "reviews_count"> }) {
  const t = useTranslations("instructor");
  if (i.rating === null) return <span className={s.meta}>{t("new")}</span>;
  return <span className={s.stars}><Star className={s.star} />{i.rating.toFixed(1)} ({i.reviews_count})</span>;
}

export function Face({ i }: { i: Pick<Instructor, "id" | "photo" | "name"> }) {
  // eslint-disable-next-line @next/next/no-img-element -- served by our own API, already resized
  return i.photo ? <img className={s.face} src={i.photo} alt={i.name} loading="lazy" /> : <Portrait look={((i.id % 4) + 1) as 1 | 2 | 3 | 4} className={s.face} />;
}

function InstructorList() {
  const t = useTranslations();
  const [discipline, setDiscipline] = useState<Discipline | "">("");
  const [sort, setSort] = useState<"rating" | "cheap" | "experience">("rating");
  const [free, setFree] = useState(false);
  const list = useInstructors({ discipline, sort, available: free || undefined });
  const { data: me } = useMe();
  const mine = useMyInstructor(!!me);
  return (
    <section className={s.block} id="instructors">
      <div className={s.blockHead}>
        <h2 className={s.h2}>{t("learn.instructors")}</h2>
        <Link className={s.link} href="/teach">{mine.data ? t("common.edit") : t("learn.beInstructor")}</Link>
      </div>
      <div className={s.stack}>
        <div className={s.chips} role="group" aria-label={t("learn.instructors")}>
          {(["", "ski", "snowboard"] as const).map((d) => <button key={d} className={s.chip} aria-pressed={discipline === d} onClick={() => setDiscipline(d)}>{d ? t(`instructor.disciplines.${d}`) : t("common.all")}</button>)}
          <button className={s.chip} aria-pressed={free} onClick={() => setFree(!free)}>{t("learn.filterFree")}</button>
          <select className={s.chip} value={sort} aria-label={t("learn.sort.rating")} onChange={(e) => setSort(e.target.value as typeof sort)}>
            {(["rating", "cheap", "experience"] as const).map((k) => <option key={k} value={k}>{t(`learn.sort.${k}`)}</option>)}
          </select>
        </div>
        {list.isPending && <Loading />}
        {list.isError && !list.data && <Failed error={list.error} retry={() => list.refetch()} />}
        {list.data?.items.length === 0 && (
          <div className={s.quiet}>
            <h3 className={s.h3}>{t("learn.noInstructors")}</h3>
            <p>{t("learn.noInstructorsText")}</p>
            <Link className={clsx(s.btn, s.btnGo)} href="/teach">{t("learn.beInstructor")}</Link>
          </div>
        )}
        <div className={s.people}>
          {list.data?.items.map((i) => (
            <Link key={i.id} href={`/learn/instructors/${i.id}`} className={s.person}>
              <div className={s.faceBox}><Face i={i} /></div>
              <div className={s.personText}>
                <strong>{i.name}</strong>
                <span>{i.disciplines.map((d) => t(`instructor.disciplines.${d}`)).join(", ")}. {t("instructor.years", { n: i.experience_years })}</span>
                <span className={s.meta}>{i.languages.map((l) => t(`instructor.languages.${l}`)).join(", ")}</span>
                <span className={s.meta}><Status value={i.availability} /> {i.verified && <BadgeCheck size={18} aria-label={t("instructor.verified")} color="var(--blue)" />}</span>
                <span className={s.personRight}>
                  <span className={s.price}>{som(i.hourly_uzs)} <small>{t("instructor.hour")}</small></span>{" "}
                  <Rating i={i} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function InstructorView({ id }: { id: number }) {
  const t = useTranslations("instructor");
  const c = useTranslations("common");
  const qc = useQueryClient();
  const { data: i, error, isPending, refetch } = useInstructor(id);
  const { me, fail } = useMember();
  const verify = useMutation({
    mutationFn: (on: boolean) => api<Instructor>(`/instructors/${id}/verify?verified=${on}`, { method: "POST" }),
    onSuccess: (x) => qc.setQueryData(["instructor", id], x),
    onError: fail,
  });
  if (isPending) return <Loading />;
  if (!i) return <><Back href="/learn" /><Failed error={error} retry={() => refetch()} /></>;
  return (
    <>
      <Back href="/learn" />
      <div className={s.profile}>
        <div className={clsx(s.profileFace, i.id % 2 === 0 && s.tone2, i.id % 3 === 0 && s.tone3)}><Face i={i} /></div>
        <div className={s.stack}>
          <h1 className={s.h1}>{i.name}</h1>
          <p className={s.meta}>
            <span>{i.disciplines.map((d) => t(`disciplines.${d}`)).join(", ")}</span>
            <span>{t("years", { n: i.experience_years })}</span>
            <span>{i.languages.map((l) => t(`languages.${l}`)).join(", ")}</span>
          </p>
          <div className={s.actions}>
            <Status value={i.availability} />
            <Rating i={i} />
            {i.verified && <span className={s.verified}><BadgeCheck size={20} aria-hidden /> {t("verified")}</span>}
          </div>
          <p className={s.price}>{som(i.hourly_uzs)} <small>{t("hour")}</small></p>
          {i.bio && <p className={s.prose}>{i.bio}</p>}
          <div className={s.bar}>
            {i.mine ? <Link className={s.btn} href="/teach">{c("edit")}</Link> : <ContactButton kind="instructors" id={i.id} />}
          </div>
          {!i.mine && <p className={s.meta}>{t("say")}</p>}
          {i.prices.length > 0 && (
            <section>
              <h2 className={s.h2} style={{ marginBottom: "0.75rem" }}>{t("prices")}</h2>
              <table className={s.table}>
                <tbody>
                  {i.prices.map((p, n) => (
                    <tr key={n}>
                      <th scope="row">{p.title}<small>{t("hours", { n: p.hours })}, {t("people", { n: p.people })}</small></th>
                      <td>{som(p.price_uzs)} {c("som")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          <div className={s.actions}>
            <Share title={i.name} path={`/learn/instructors/${i.id}`} />
            {!i.mine && <Complain type="instructor" id={i.id} />}
            {me?.role === "admin" && <button className={s.link} disabled={verify.isPending} onClick={() => verify.mutate(!i.verified)}>{i.verified ? t("unverify") : t("verify")}</button>}
          </div>
        </div>
      </div>
      <Reviews instructor={i} />
    </>
  );
}

function Reviews({ instructor: i }: { instructor: Instructor }) {
  const t = useTranslations("instructor");
  const locale = useLocale();
  const qc = useQueryClient();
  const { data } = useReviews(i.id);
  const { member, me } = useMember();
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  const save = useMutation({
    mutationFn: () => api<Review>(`/instructors/${i.id}/reviews`, { method: "PUT", body: { stars, text } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reviews", i.id] });
      qc.invalidateQueries({ queryKey: ["instructor", i.id] });
    },
  });
  return (
    <section className={s.block}>
      <div className={s.blockHead}><h2 className={s.h2}>{t("reviewsTitle")}</h2></div>
      <div className={s.stack}>
        {data?.length === 0 && <p>{t("noReviews")}</p>}
        {data?.map((r) => (
          <div key={r.id} className={s.card}>
            <span className={s.stars} role="img" aria-label={t("stars", { n: r.stars })}>{Array.from({ length: r.stars }, (_, n) => <Star key={n} className={s.star} />)}</span>
            {r.text && <p className={s.prose}>{r.text}</p>}
            <div className={s.actions}><span className={s.meta}>{r.username}, {ago(r.created_at, locale)}</span>{r.username !== me?.username && <Complain type="review" id={r.id} />}</div>
          </div>
        ))}
        {!i.mine && (
          save.isSuccess ? <p className={s.meta} role="status"><Check size={18} aria-hidden /> {t("thanks")}</p> : (
            <form className={s.form} onSubmit={(e) => { e.preventDefault(); member(() => save.mutate())(); }}>
              <h3 className={s.h3}>{t("rate")}</h3>
              <div className={s.rate} role="group" aria-label={t("rate")}>
                {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" data-on={n <= stars} aria-pressed={n === stars} aria-label={t("stars", { n })} onClick={() => setStars(n)}><Star /></button>)}
              </div>
              {stars > 0 && (
                <>
                  <Field label={t("text")}><textarea className={s.input} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} /></Field>
                  <ErrorLine error={save.error} />
                  <div><button className={s.btn} disabled={save.isPending}>{t("sendReview")}</button></div>
                </>
              )}
            </form>
          )
        )}
      </div>
    </section>
  );
}

export function TeachView() {
  const t = useTranslations("teach");
  const { data: me, isPending } = useMe();
  const mine = useMyInstructor(!!me);
  return (
    <>
      <Back href="/learn" />
      <h1 className={s.h1}>{t("title")}</h1>
      <p className={s.lead}>{t("lead")}</p>
      <div className={s.block}>
        {isPending || (me && mine.isPending) ? <Loading /> : !me ? <NeedAccount text={t("needAccount")} /> : mine.isError ? <Failed error={mine.error} retry={() => mine.refetch()} /> : <TeachForm key={mine.data?.id ?? 0} mine={mine.data ?? null} me={me} />}
      </div>
    </>
  );
}

const LANGS: Lang[] = ["uz", "ru", "en"];
const STATES: Availability[] = ["available", "busy", "off_season"];
const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

function TeachForm({ mine, me }: { mine: MyProfile | null; me: User }) {
  const t = useTranslations("teach");
  const ti = useTranslations("instructor");
  const c = useTranslations("common");
  const qc = useQueryClient();
  const [disciplines, setDisciplines] = useState<Discipline[]>(mine?.disciplines ?? []);
  const locale = useLocale();
  const [languages, setLanguages] = useState<Lang[]>(mine?.languages ?? [locale as Lang]);
  const [hourly, setHourly] = useState(mine?.hourly_uzs ?? 0);
  const [rows, setRows] = useState<PriceRow[]>(mine?.prices ?? []);
  const { fail } = useMember();
  const done = () => Promise.all([qc.invalidateQueries({ queryKey: ["instructors"] }), mine && qc.invalidateQueries({ queryKey: ["instructor", mine.id] })]);
  const save = useMutation({ mutationFn: (body: unknown) => api<Instructor>("/instructors/me", { method: "PUT", body }), onSuccess: done });
  const photo = useMutation({ mutationFn: async (f: File) => api<Instructor>("/instructors/me/photo", { method: "POST", body: await photoForm(f) }), onSuccess: done, onError: fail });
  const remove = useMutation({ mutationFn: () => api("/instructors/me", { method: "DELETE" }), onSuccess: done, onError: fail });
  const setRow = (n: number, patch: Partial<PriceRow>) => setRows(rows.map((r, i) => (i === n ? { ...r, ...patch } : r)));

  return (
    <div className={s.stack}>
      {mine && (
        <section className={s.card}>
          <div className={s.faceBox} style={{ width: 132 }}><Face i={mine} /></div>
          <PhotoInput label={t("photo")} busy={photo.isPending} onFiles={([f]) => photo.mutate(f)} />
          <p className={s.meta}>{t("photoHint")}</p>
          <Link className={clsx(s.btn, s.btnLine)} href={`/learn/instructors/${mine.id}`}>{t("view")}</Link>
        </section>
      )}
      <form
        className={s.form}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save.mutate({
            name: f.get("name"), disciplines, languages, resorts: ["amirsoy"], experience_years: Number(f.get("years")), bio: f.get("bio"),
            phone: f.get("phone"), telegram: f.get("telegram") || null, hourly_uzs: hourly, prices: rows.filter((r) => r.title.trim()), availability: f.get("availability"),
          });
        }}
      >
        <Field label={t("name")}><input className={s.input} name="name" required minLength={2} maxLength={60} defaultValue={mine?.name} autoComplete="name" /></Field>
        <fieldset className={s.checks}>
          <legend>{t("teaches")}</legend>
          {(["ski", "snowboard"] as const).map((d) => <label key={d} className={s.check}><input type="checkbox" checked={disciplines.includes(d)} onChange={() => setDisciplines(toggle(disciplines, d))} />{ti(`disciplines.${d}`)}</label>)}
        </fieldset>
        <fieldset className={s.checks}>
          <legend>{t("speaks")}</legend>
          {LANGS.map((l) => <label key={l} className={s.check}><input type="checkbox" checked={languages.includes(l)} onChange={() => setLanguages(toggle(languages, l))} />{ti(`languages.${l}`)}</label>)}
        </fieldset>
        <div className={s.two}>
          <Field label={t("years")}><input className={s.input} name="years" type="number" inputMode="numeric" min={0} max={60} required defaultValue={mine?.experience_years} /></Field>
          <Field label={<>{t("hourly")}, {c("som")}</>}><PriceInput value={hourly} onChange={setHourly} required placeholder={"500 000"} /></Field>
        </div>
        <Field label={t("phone")}><input className={s.input} name="phone" type="tel" required defaultValue={phoneText(mine?.phone ?? me.phone ?? "")} autoComplete="tel" placeholder="+998 90 123 45 67" /></Field>
        <Field label={<>Telegram ({c("optional")})</>}><input className={s.input} name="telegram" defaultValue={(mine ? mine.telegram : me.telegram) ?? ""} autoCapitalize="none" autoCorrect="off" placeholder="username" /></Field>
        <Field label={t("status")}>
          <select className={s.input} name="availability" defaultValue={mine?.availability ?? "available"}>{STATES.map((x) => <option key={x} value={x}>{ti(`status.${x}`)}</option>)}</select>
        </Field>
        <Field label={t("bio")}><textarea className={s.input} name="bio" maxLength={2000} defaultValue={mine?.bio} placeholder={t("bioHint")} /></Field>
        <div className={s.stack}>
          <h2 className={s.h2}>{t("list")}</h2>
          {rows.map((r, n) => (
            <div key={n} className={s.priceRow}>
              <Field label={t("rowTitle")}><input className={s.input} value={r.title} maxLength={60} required onChange={(e) => setRow(n, { title: e.target.value })} /></Field>
              <Field label={t("rowHours")}><input className={s.input} type="number" inputMode="decimal" min={0.5} max={12} step={0.5} value={r.hours} onChange={(e) => setRow(n, { hours: Number(e.target.value) })} /></Field>
              <Field label={t("rowPeople")}><input className={s.input} type="number" inputMode="numeric" min={1} max={20} value={r.people} onChange={(e) => setRow(n, { people: Number(e.target.value) })} /></Field>
              <Field label={t("rowPrice")}><PriceInput value={r.price_uzs} required onChange={(v) => setRow(n, { price_uzs: v })} /></Field>
              <button type="button" className={clsx(s.btn, s.btnLine)} aria-label={c("delete")} onClick={() => setRows(rows.filter((_, i) => i !== n))}><Trash2 size={20} aria-hidden /></button>
            </div>
          ))}
          <div><button type="button" className={clsx(s.btn, s.btnLine)} onClick={() => setRows([...rows, { title: "", hours: 1, people: 1, price_uzs: hourly }])}><Plus size={20} aria-hidden /> {t("addRow")}</button></div>
        </div>
        <ErrorLine error={save.error} />
        {save.isSuccess && <p className={s.meta} role="status"><Check size={18} aria-hidden /> {t("saved")}</p>}
        <div className={s.bar}><button className={clsx(s.btn, s.btnGo)} disabled={save.isPending}>{save.isPending ? c("saving") : c("save")}</button></div>
      </form>
      {mine && <div><SureButton onSure={() => remove.mutate()}>{t("remove")}</SureButton></div>}
    </div>
  );
}
