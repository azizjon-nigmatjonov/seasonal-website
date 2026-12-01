"use client";

import { clsx } from "clsx";
import { CarFront, Check, MapPin, Pencil, Phone, Plus, Send, UserRoundPlus, Users } from "lucide-react";
import { useId, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "use-intl";
import { api } from "@/lib/api/client";
import { useMe, useTrip, useTripAction, useTrips } from "@/lib/api/queries";
import type { Car, Person, Trip, User } from "@/lib/api/types";
import { clock, dayIn, dayMonth, dayValue, nextDay, phoneText, tashkentIso, timeValue, weekday } from "@/lib/format";
import { useFlip } from "@/lib/motion";
import s from "@/styles/sign.module.css";
import { Face } from "./learn";
import { TelegramOffer } from "./telegram";
import { Back, Complain, ErrorLine, Failed, Field, Link, Loading, NeedAccount, Share, Stepper, SureButton, useGo, useMember } from "./ui";
import { When } from "./when";

const inGroup = (t: Trip) => t.my_status === "owner" || t.my_status === "member";

export function TripsView() {
  const t = useTranslations("trip");
  const trips = useTrips();
  const [onlySeats, setOnlySeats] = useState(false);
  const all = trips.data ?? [];
  const mine = all.filter((x) => x.my_status && x.my_status !== "declined");
  const rest = all.filter((x) => !mine.includes(x));
  const shown = onlySeats ? rest.filter((x) => x.free_seats > 0) : rest;
  return (
    <>
      <h1 className={s.h1}>{t("title")}</h1>
      <p className={s.lead}>{t("lead")}</p>
      <div className={s.actions} style={{ marginTop: "1rem" }}>
        <Link className={clsx(s.btn, s.btnGo, s.wideOnPhone)} href="/trips/new"><Plus size={20} aria-hidden /> {t("open")}</Link>
      </div>
      {trips.isPending && <div className={s.block}><Loading count={3} /></div>}
      {trips.isError && !trips.data && <div className={s.block}><Failed error={trips.error} retry={() => trips.refetch()} /></div>}
      {mine.length > 0 && (
        <section className={s.block}>
          <div className={s.blockHead}><h2 className={s.h2}>{t("mine")}</h2></div>
          <div className={s.trips}>{mine.map((x) => <TripCard key={x.id} trip={x} />)}</div>
        </section>
      )}
      {trips.data && (rest.length > 0 || mine.length === 0) && (
        <section className={s.block}>
          <div className={s.blockHead}>
            <h2 className={s.h2}>{t("others")}</h2>
            {rest.length > 2 && <button className={s.chip} aria-pressed={onlySeats} onClick={() => setOnlySeats(!onlySeats)}>{t("onlySeats")}</button>}
          </div>
          {shown.length === 0 && <p className={s.quiet}>{t(rest.length ? "noSeats" : "empty")}</p>}
          <div className={s.trips}>{shown.map((x) => <TripCard key={x.id} trip={x} />)}</div>
        </section>
      )}
    </>
  );
}

/** For the home page. */
export function NextTrips() {
  const t = useTranslations("trip");
  const trips = useTrips();
  return (
    <section className={s.block}>
      <div className={s.blockHead}>
        <h2 className={s.h2}>{t("next")}</h2>
        <Link className={s.link} href="/trips">{t("all")}</Link>
      </div>
      {trips.data?.length === 0 && <p className={s.lead} style={{ marginTop: 0 }}>{t("empty")} <Link className={s.inline} href="/trips/new">{t("open")}</Link></p>}
      <div className={s.trips}>{trips.data?.slice(0, 3).map((x) => <TripCard key={x.id} trip={x} />)}</div>
    </section>
  );
}

function Cars({ trip: x }: { trip: Trip }) {
  const t = useTranslations("trip");
  return (
    <span className={s.fact}>
      <CarFront size={20} aria-hidden />
      <span>
        {t("cars", { n: x.cars })}
        {x.cars > 0 && x.need_seats === 0 && <>, <b className={x.free_seats ? s.good : undefined}>{t("seats", { n: x.free_seats })}</b></>}
        {x.need_seats > 0 && <>, {t("need", { n: x.need_seats })}</>}
      </span>
    </span>
  );
}

function Status({ trip: x }: { trip: Trip }) {
  const t = useTranslations("trip");
  if (x.my_status === "owner" && x.requests_count > 0) return <span className={clsx(s.state, s.stateNew)}>{t("requestsN", { n: x.requests_count })}</span>;
  if (x.my_status) return <span className={clsx(s.state, inGroup(x) && s.stateIn)}>{t(`status.${x.my_status}`)}</span>;
  if (x.people >= x.size) return <span className={s.state}>{t("full")}</span>;
  return null;
}

/** A square portrait: their photo, or a drawn rider. */
function Small({ p }: { p: Pick<Person, "user_id" | "photo" | "username"> }) {
  return <span className={s.mini} title={p.username}><Face i={{ id: p.user_id, photo: p.photo, name: p.username }} /></span>;
}

function TripCard({ trip: x }: { trip: Trip }) {
  const t = useTranslations("trip");
  const locale = useLocale();
  return (
    <Link href={`/trips/${x.id}`} className={s.trip}>
      <span className={s.tripDate}>
        <span>{weekday(x.starts_at, locale)}</span>
        <b>{dayMonth(x.starts_at, locale)}</b>
        <span>{clock(x.starts_at)}</span>
      </span>
      <span className={s.tripBody}>
        <strong>{x.meeting_point}</strong>
        <Cars trip={x} />
        <span className={s.fact}><Users size={20} aria-hidden /> <span>{t("people", { n: x.people, size: x.size })}{x.owner && `, ${x.members.map((m) => m.username).slice(0, 3).join(", ")}`}{x.members.length > 3 && "…"}</span></span>
        <span className={s.crew}>
          {x.members.slice(0, 5).map((p) => <Small key={p.user_id} p={p} />)}
          <Status trip={x} />
        </span>
      </span>
    </Link>
  );
}

export function TripView({ id }: { id: number }) {
  const t = useTranslations("trip");
  const locale = useLocale();
  const { data: me } = useMe();
  const q = useTrip(id);
  const [editing, setEditing] = useState(false);
  const box = useFlip<HTMLDivElement>();
  const x = q.data;
  if (q.isPending) return <><Back href="/trips" /><Loading /></>;
  if (!x) return <><Back href="/trips" /><Failed error={q.error} retry={() => q.refetch()} /></>;
  if (editing && me) return <TripForm trip={x} me={me} done={() => setEditing(false)} />;
  return (
    <div ref={box} className={s.tripPage}>
      <Back href="/trips" />
      <h1 className={s.h1}>{weekday(x.starts_at, locale)}, {dayMonth(x.starts_at, locale)} {clock(x.starts_at)}</h1>
      <section className={s.card} style={{ marginTop: "1rem" }}>
        <p className={clsx(s.fact, s.factBig)}><MapPin size={22} aria-hidden /> <span>{x.meeting_point}</span></p>
        <Cars trip={x} />
        <span className={s.fact}><Users size={20} aria-hidden /> <span>{t("people", { n: x.people, size: x.size })}</span></span>
        {x.note && <p className={s.prose}>{x.note}</p>}
        <div><Status trip={x} /></div>
        <div className={s.actions}>
          <Share className={x.my_status === "owner" ? clsx(s.btn, s.btnLine) : undefined} title={`${dayMonth(x.starts_at, locale)}, ${x.meeting_point}`} path={`/trips/${x.id}`} />
          {me && x.my_status !== "owner" && <Complain type="trip" id={x.id} />}
        </div>
      </section>
      {x.my_status === "owner" && <Requests trip={x} />}
      {x.my_status === "owner" && <TelegramOffer what="requests" className={s.block} />}
      {me === null && <div className={s.block}><NeedAccount text={t("guest")} /></div>}
      {me && !inGroup(x) && <Ask trip={x} me={me} />}
      {inGroup(x) && <MyCar key={`${x.id}`} trip={x} />}
      {x.members.length > 0 && (
        <section className={s.block}>
          <div className={s.blockHead}><h2 className={s.h2}>{t("group")}</h2></div>
          {inGroup(x) && x.people > 1 && <p className={s.meta}>{t("inText")}</p>}
          <div className={s.stack}>
            {x.members.map((p) => (
              <PersonRow key={p.user_id} p={p}>
                {x.my_status === "owner" && !p.owner && <RemoveMember trip={x} p={p} />}
              </PersonRow>
            ))}
          </div>
        </section>
      )}
      {me && inGroup(x) && !me.phone && !me.telegram && <NoContact />}
      {x.my_status === "owner" ? <OwnerTools trip={x} edit={() => setEditing(true)} /> : x.my_status === "member" && <Leave trip={x} label={t("leave")} />}
    </div>
  );
}

function NoContact() {
  const t = useTranslations("trip");
  return <p className={clsx(s.note, s.block)}>{t("noContact")} <Link className={s.inline} href="/me">{t("toProfile")}</Link></p>;
}

function PersonRow({ p, children }: { p: Person; children?: React.ReactNode }) {
  const t = useTranslations("trip");
  const c = useTranslations("common");
  const years = [p.ski_years !== null && t("ski", { n: p.ski_years }), p.snowboard_years !== null && t("snowboard", { n: p.snowboard_years })].filter(Boolean).join(", ");
  return (
    <article className={s.member} data-flip={`p${p.user_id}`}>
      <span className={s.memberFace}><Face i={{ id: p.user_id, photo: p.photo, name: p.username }} /></span>
      <div className={s.memberText}>
        <h3>{p.username}{p.owner && <span className={s.state}>{t("owner")}</span>}{p.me && <span className={s.state}>{t("you")}</span>}</h3>
        <p className={s.fact}><CarFront size={18} aria-hidden /> <span>{p.has_car ? t("withCar", { n: p.free_seats }) : t("withoutCar")}</span></p>
        {years && <p>{years}</p>}
        {p.hobbies && <p>{p.hobbies}</p>}
        {p.message && <p className={s.memberSays}>{p.message}</p>}
      </div>
      {!p.me && (p.phone || p.telegram) && (
        <div className={s.memberContact}>
          {p.phone && <a className={clsx(s.btn, s.btnLine)} href={`tel:${p.phone}`} aria-label={`${c("call")}: ${p.username}`}><Phone size={20} aria-hidden /> {phoneText(p.phone)}</a>}
          {p.telegram && <a className={clsx(s.btn, s.btnLine)} href={`https://t.me/${p.telegram}`} rel="noopener"><Send size={20} aria-hidden /> @{p.telegram}</a>}
        </div>
      )}
      {children && <div className={s.memberContact}>{children}</div>}
    </article>
  );
}

/** The owner decides, with everything needed for it on one card. */
function Requests({ trip: x }: { trip: Trip }) {
  const t = useTranslations("trip");
  const { fail } = useMember();
  const act = useTripAction(x.id);
  const full = x.people >= x.size;
  if (!x.requests.length) return null;
  const answer = (p: Person, what: "accept" | "decline") => act.mutate({ path: `/people/${p.user_id}/${what}` }, { onError: fail });
  return (
    <section className={s.block}>
      <div className={s.blockHead}><h2 className={s.h2}>{t("requests")}</h2></div>
      {full && <p className={s.note} style={{ marginBottom: "0.75rem" }}>{t("fullOwner")}</p>}
      <div className={s.stack}>
        {x.requests.map((p) => (
          <PersonRow key={p.user_id} p={p}>
            <button className={clsx(s.btn, s.btnOn)} disabled={act.isPending || full} onClick={() => answer(p, "accept")}><Check size={20} aria-hidden /> {t("accept")}</button>
            <SureButton onSure={() => answer(p, "decline")}>{t("decline")}</SureButton>
          </PersonRow>
        ))}
      </div>
    </section>
  );
}

function RemoveMember({ trip, p }: { trip: Trip; p: Person }) {
  const t = useTranslations("trip");
  const { fail } = useMember();
  const act = useTripAction(trip.id);
  return <SureButton className={s.link} onSure={() => act.mutate({ path: `/people/${p.user_id}/decline` }, { onError: fail })}>{t("remove")}</SureButton>;
}

function Ask({ trip: x, me }: { trip: Trip; me: User }) {
  const t = useTranslations("trip");
  const act = useTripAction(x.id);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [car, setCar] = useState<Car>({ has_car: false, free_seats: 3 });
  if (x.my_status === "declined") return <p className={clsx(s.quiet, s.block)}>{t("declinedText")}</p>;
  if (x.my_status === "asked")
    return (
      <div className={clsx(s.quiet, s.block)} role="status">
        <p>{t("sent")}</p>
        <TelegramOffer what="answer" />
        <Leave trip={x} label={t("takeBack")} />
      </div>
    );
  if (x.people >= x.size) return <p className={clsx(s.quiet, s.block)}>{t("full")}.</p>;
  if (!open)
    return <div className={s.bar}><button className={clsx(s.btn, s.btnGo)} onClick={() => setOpen(true)}><UserRoundPlus size={20} aria-hidden /> {t("ask")}</button></div>;
  return (
    <form
      className={clsx(s.form, s.card, s.block)}
      onSubmit={(e) => {
        e.preventDefault();
        act.mutate({ path: "/ask", body: { message, ...car } }, { onSuccess: () => setOpen(false) });
      }}
    >
      <p>{t("askText")}</p>
      {!me.phone && !me.telegram && <p className={s.note}>{t("noContact")} <Link className={s.inline} href="/me">{t("toProfile")}</Link></p>}
      <Field label={t("message")}><textarea className={s.input} maxLength={300} value={message} placeholder={t("messageHint")} onChange={(e) => setMessage(e.target.value)} /></Field>
      <CarFields car={car} onChange={setCar} />
      <ErrorLine error={act.error} />
      <div className={s.actions}>
        <button className={clsx(s.btn, s.btnGo)} disabled={act.isPending}><Send size={20} aria-hidden /> {t("send")}</button>
        <button type="button" className={s.link} onClick={() => setOpen(false)}>{t("notNow")}</button>
      </div>
    </form>
  );
}

function CarFields({ car, onChange }: { car: Car; onChange: (c: Car) => void }) {
  const t = useTranslations("trip");
  const name = useId();
  return (
    <>
      <div className={s.checks} role="group" aria-label={t("carLabel")}>
        {[true, false].map((has) => (
          <label key={String(has)} className={s.check}><input type="radio" name={name} checked={car.has_car === has} onChange={() => onChange({ ...car, has_car: has })} />{t(has ? "car" : "noCar")}</label>
        ))}
      </div>
      {car.has_car && <Stepper label={t("freeSeats")} min={0} max={8} value={car.free_seats} onChange={(n) => onChange({ ...car, free_seats: n })} />}
    </>
  );
}

/** Everybody in the group says this about their own car, whenever it changes. */
function MyCar({ trip: x }: { trip: Trip }) {
  const t = useTranslations("trip");
  const { fail } = useMember();
  const act = useTripAction(x.id);
  const mine = x.members.find((p) => p.me);
  const saved: Car = { has_car: mine?.has_car ?? false, free_seats: mine?.free_seats ?? 0 };
  const [seats, setSeats] = useState(saved.free_seats || 3);
  const save = (car: Car) => act.mutate({ path: "/car", method: "PUT", body: car }, { onError: fail });
  return (
    <section className={clsx(s.card, s.block)}>
      <h2 className={s.h3}>{t("myCar")}</h2>
      <CarFields
        car={act.isPending ? (act.variables.body as Car) : saved}
        onChange={(car) => {
          const next = car.has_car && !saved.has_car ? { has_car: true, free_seats: seats } : car;
          if (next.has_car) setSeats(next.free_seats);
          save(next);
        }}
      />
    </section>
  );
}

function Leave({ trip, label }: { trip: Trip; label: string }) {
  const { fail } = useMember();
  const act = useTripAction(trip.id);
  return <div className={trip.my_status === "member" ? s.block : undefined}><SureButton className={clsx(s.btn, s.btnLine)} onSure={() => act.mutate({ path: "/leave" }, { onError: fail })}>{label}</SureButton></div>;
}

function OwnerTools({ trip: x, edit }: { trip: Trip; edit: () => void }) {
  const t = useTranslations("trip");
  const go = useGo();
  const qc = useQueryClient();
  const { fail } = useMember();
  const cancel = useMutation({
    mutationFn: () => api(`/trips/${x.id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ["trip", x.id] });
      qc.invalidateQueries({ queryKey: ["trips"] });
      go("/trips");
    },
    onError: fail,
  });
  return (
    <div className={clsx(s.actions, s.block)}>
      <button className={clsx(s.btn, s.btnLine)} onClick={edit}><Pencil size={20} aria-hidden /> {t("edit")}</button>
      <SureButton onSure={() => cancel.mutate()}>{t("cancel")}</SureButton>
    </div>
  );
}

export function NewTripView() {
  const t = useTranslations("trip");
  const { data: me, isPending } = useMe();
  if (isPending) return <Loading />;
  if (!me) return <><Back href="/trips" /><h1 className={s.h1}>{t("open")}</h1><div className={s.block}><NeedAccount text={t("needAccount")} /></div></>;
  return <TripForm me={me} />;
}

function TripForm({ trip, me, done }: { trip?: Trip; me: User; done?: () => void }) {
  const t = useTranslations("trip");
  const c = useTranslations("common");
  const w = useTranslations("when");
  const go = useGo();
  const qc = useQueryClient();
  const [date, setDate] = useState(() => (trip ? dayValue(trip.starts_at) : dayIn(1)));
  const [time, setTime] = useState(trip ? timeValue(trip.starts_at) : "07:00");
  const [size, setSize] = useState(trip?.size ?? 4);
  const [car, setCar] = useState<Car>({ has_car: false, free_seats: 3 });
  const save = useMutation({
    mutationFn: (body: object) => api<Trip>(trip ? `/trips/${trip.id}` : "/trips", { method: trip ? "PUT" : "POST", body }),
    onSuccess: (x) => {
      qc.setQueryData(["trip", x.id], x);
      qc.invalidateQueries({ queryKey: ["trips"] });
      if (done) done();
      else go(`/trips/${x.id}`);
      window.scrollTo({ top: 0 });
    },
  });
  const days = ([["tomorrow", dayIn(1)], ["sat", nextDay(6)], ["sun", nextDay(0)]] as const).filter(([, d], n, all) => all.findIndex(([, e]) => e === d) === n);
  return (
    <div className={s.tripPage}>
      {done ? <button className={s.back} onClick={done}>{c("cancel")}</button> : <Back href="/trips" />}
      <h1 className={s.h1}>{t(trip ? "edit" : "open")}</h1>
      <form
        className={clsx(s.form, s.block)}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const body = { starts_at: tashkentIso(`${date}T${time}`), meeting_point: String(f.get("where")).trim(), size, note: String(f.get("note")).trim() };
          save.mutate(trip ? body : { ...body, ...car });
        }}
      >
        <div className={s.checks} role="group" aria-label={w("date")}>
          {days.map(([k, d]) => <button key={k} type="button" className={s.chip} aria-pressed={date === d} onClick={() => setDate(d)}>{k === "tomorrow" ? w(k) : t(k)}</button>)}
        </div>
        <When date={date} time={time} onChange={(d, h) => { setDate(d); setTime(h); }} />
        <Field label={t("where")}><input className={s.input} name="where" required minLength={2} maxLength={120} defaultValue={trip?.meeting_point} placeholder={t("whereHint")} /></Field>
        <Stepper label={t("size")} min={Math.max(2, trip?.people ?? 2)} max={30} value={size} onChange={setSize} />
        {!trip && <CarFields car={car} onChange={setCar} />}
        <Field label={<>{t("note")} ({c("optional")})</>}><textarea className={s.input} name="note" maxLength={500} defaultValue={trip?.note} placeholder={t("noteHint")} /></Field>
        {!trip && !me.phone && !me.telegram && <p className={s.note}>{t("noContact")} <Link className={s.inline} href="/me">{t("toProfile")}</Link></p>}
        <ErrorLine error={save.error} />
        <div className={s.bar}><button className={clsx(s.btn, s.btnGo)} disabled={save.isPending}><Check size={20} aria-hidden /> {save.isPending ? c("saving") : trip ? c("save") : t("publish")}</button></div>
      </form>
    </div>
  );
}
