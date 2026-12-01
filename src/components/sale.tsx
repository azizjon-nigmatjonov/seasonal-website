"use client";

import { clsx } from "clsx";
import { Check, MapPin, Plus, Sparkles } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "use-intl";
import { api } from "@/lib/api/client";
import { useListing, useListings, useMe } from "@/lib/api/queries";
import { CONDITIONS, GEAR, type Condition, type Gear, type Listing, type ListingDraft, type ListingStatus, type Mode, type User } from "@/lib/api/types";
import { ago, phoneText, som } from "@/lib/format";
import { photoForm } from "@/lib/photo";
import s from "@/styles/sign.module.css";
import { GearArt } from "./art";
import { Back, Complain, ContactButton, ErrorLine, Failed, Field, Link, Loading, NeedAccount, PhotoInput, PriceInput, Share, SureButton, useGo, useMember } from "./ui";

export function SaleView() {
  const t = useTranslations("sale");
  const c = useTranslations("common");
  const [mode, setMode] = useState<Mode | "">("");
  const [category, setCategory] = useState<Gear | "">("");
  const [sort, setSort] = useState<"new" | "cheap" | "expensive">("new");
  const [q, setQ] = useState("");
  const list = useListings({ mode, category, sort, q: useDeferredValue(q.trim()), limit: 50 });
  return (
    <>
      <h1 className={s.h1}>{t("title")}</h1>
      <p className={s.lead}>{t("lead")}</p>
      <div className={s.stack} style={{ marginTop: "1rem" }}>
        <div><Link className={clsx(s.btn, s.btnGo, s.wideOnPhone)} href="/sale/new"><Plus size={20} aria-hidden /> {t("add")}</Link></div>
        <div className={s.tabs} role="group" aria-label={t("title")}>
          {([["", c("all")], ["sale", t("toBuy")], ["rent", t("toRent")]] as const).map(([id, label]) => <button key={id} className={s.chip} aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>)}
        </div>
        <input className={s.input} type="search" enterKeyHint="search" aria-label={t("search")} placeholder={t("search")} value={q} maxLength={100} onChange={(e) => setQ(e.target.value)} />
        <div className={s.chips} role="group" aria-label={t("category.all")}>
          <select className={s.chip} value={sort} aria-label={t(`sort.${sort}`)} onChange={(e) => setSort(e.target.value as typeof sort)}>
            {(["new", "cheap", "expensive"] as const).map((k) => <option key={k} value={k}>{t(`sort.${k}`)}</option>)}
          </select>
          <button className={s.chip} aria-pressed={!category} onClick={() => setCategory("")}>{t("category.all")}</button>
          {GEAR.map((k) => <button key={k} className={s.chip} aria-pressed={category === k} onClick={() => setCategory(k)}>{t(`category.${k}`)}</button>)}
        </div>
      </div>
      {list.isPending && <Loading />}
      {list.isError && !list.data && <Failed error={list.error} retry={() => list.refetch()} />}
      {list.data && <p className={s.meta} style={{ marginTop: "0.75rem" }} role="status">{t("found", { n: list.data.total })}</p>}
      {list.data?.items.length === 0 && <div className={s.quiet} style={{ marginTop: "0.75rem" }}><h2 className={s.h3}>{t("empty")}</h2><p>{t("emptyText")}</p></div>}
      <div className={s.rack}>{list.data?.items.map((l) => <Hang key={l.id} listing={l} />)}</div>
    </>
  );
}

export function Hang({ listing: l }: { listing: Listing }) {
  const t = useTranslations();
  return (
    <Link href={`/sale/${l.id}`} className={clsx(s.hang, l.status !== "active" && s.gone)}>
      <div className={s.hook}>
        {l.photos[0]
          // eslint-disable-next-line @next/next/no-img-element -- our API, already resized
          ? <img className={s.photo} src={l.photos[0]} alt="" loading="lazy" />
          : <GearArt art={l.category} className={s.art} />}
      </div>
      <div className={s.tag}>
        <b className={s.price}>{som(l.price_uzs)} <small>{t("common.som")}{l.mode === "rent" && ` / ${t("sale.day")}`}</small></b>
        <h2 className={s.tagTitle}>{l.title}</h2>
        <p className={s.meta}>{[l.size, t(`sale.condition.${l.condition}`)].filter(Boolean).join(", ")}</p>
        {l.city && <p className={s.meta}><MapPin size={15} aria-hidden /> {l.city}</p>}
        {l.status !== "active" && <p className={s.status}>{t(`sale.status.${l.status}`)}</p>}
      </div>
    </Link>
  );
}

export function ListingView({ id }: { id: number }) {
  const t = useTranslations();
  const locale = useLocale();
  const { data: l, error, isPending, refetch } = useListing(id);
  if (isPending) return <Loading />;
  if (!l) return <><Back href="/sale" /><Failed error={error} retry={() => refetch()} /></>;
  return (
    <>
      <Back href="/sale" />
      <div className={s.profile}>
        {l.photos.length ? (
          // eslint-disable-next-line @next/next/no-img-element -- our API, already resized
          <div className={s.gallery}>{l.photos.map((p) => <img key={p} src={p} alt={l.title} />)}</div>
        ) : <div className={s.bigArt}><GearArt art={l.category} /></div>}
        <div className={s.stack}>
          <h1 className={s.h1} style={{ fontSize: "clamp(2.25rem, 9vw, 3.5rem)" }}>{l.title}</h1>
          <p className={s.price}>{som(l.price_uzs)} <small>{t("common.som")}{l.mode === "rent" && ` / ${t("sale.day")}`}</small></p>
          <p className={s.meta}>
            <span>{t(`sale.category.${l.category}`)}</span>{l.brand && <span>{l.brand}</span>}{l.size && <span>{l.size}</span>}<span>{t(`sale.condition.${l.condition}`)}</span>
          </p>
          {l.status !== "active" && <p className={s.note}>{t(`sale.status.${l.status}`)}</p>}
          {l.description && <p className={s.prose}>{l.description}</p>}
          <p className={s.meta}>{l.city && <><MapPin size={16} aria-hidden /> {l.city}, </>}{t("listing.owner", { name: l.owner })}, {ago(l.created_at, locale)}</p>
          {l.mine ? <Own listing={l} /> : (
            <>
              <div className={s.bar}><ContactButton kind="listings" id={l.id} /></div>
              <p className={s.meta}>{t("listing.meet")}</p>
            </>
          )}
          <div className={s.actions}>
            <Share title={l.title} path={`/sale/${l.id}`} />
            {!l.mine && <Complain type="listing" id={l.id} />}
          </div>
        </div>
      </div>
    </>
  );
}

function usePhotos(id: number) {
  const qc = useQueryClient();
  const { fail } = useMember();
  return useMutation({
    mutationFn: async (files: File[]) => {
      let last: Listing | null = null;
      for (const f of files) last = await api<Listing>(`/listings/${id}/photos`, { method: "POST", body: await photoForm(f) });
      return last;
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["listing", id] });
      qc.invalidateQueries({ queryKey: ["listings"] });
    },
    onError: fail,
  });
}

function AddPhotos({ id }: { id: number }) {
  const t = useTranslations();
  const photos = usePhotos(id);
  return (
    <PhotoInput label={t("listing.addPhoto")} busy={photos.isPending} multiple onFiles={(f) => photos.mutate(f)} />
  );
}

function Own({ listing: l }: { listing: Listing }) {
  const t = useTranslations();
  const qc = useQueryClient();
  const go = useGo();
  const { fail } = useMember();
  const patch = useMutation({
    mutationFn: (status: ListingStatus) => api<Listing>(`/listings/${l.id}`, { method: "PATCH", body: { status } }),
    onSuccess: (x) => {
      qc.setQueryData(["listing", l.id], x);
      qc.invalidateQueries({ queryKey: ["listings"] });
    },
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: () => api(`/listings/${l.id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["listings"] });
      go("/sale");
    },
    onError: fail,
  });
  return (
    <div className={s.card}>
      <p>{t("listing.mine")}</p>
      <div className={s.tabs} role="group" aria-label={t("listing.status")}>
        {(["active", "reserved", "closed"] as const).map((x) => <button key={x} className={s.chip} aria-pressed={l.status === x} disabled={patch.isPending} onClick={() => patch.mutate(x)}>{t(`sale.status.${x}`)}</button>)}
      </div>
      <AddPhotos id={l.id} />
      <div><SureButton onSure={() => remove.mutate()}>{t("listing.remove")}</SureButton></div>
    </div>
  );
}

const EMPTY: ListingDraft = { mode: null, category: null, title: null, description: null, brand: null, size: null, condition: null, price_uzs: null, missing: [] };

export function SellView() {
  const t = useTranslations();
  const { data: me, isPending } = useMe();
  const [draft, setDraft] = useState<ListingDraft | null>(null);
  const [words, setWords] = useState("");
  const [made, setMade] = useState<Listing | null>(null);
  const ask = useMutation({
    mutationFn: () => api<ListingDraft>("/agent/listing-draft", { method: "POST", body: { words } }),
    onSuccess: setDraft,
  });
  if (isPending) return <Loading />;
  return (
    <>
      <Back href="/sale" />
      <h1 className={s.h1}>{t("sell.title")}</h1>
      {!me ? <div className={s.block}><NeedAccount text={t("sell.needAccount")} /></div> : made ? (
        <div className={clsx(s.card, s.block)}>
          <h2 className={s.h3}>{made.title}</h2>
          <p>{t("sell.photosNext")}</p>
          <AddPhotos id={made.id} />
          <Link className={clsx(s.btn, s.btnGo)} href={`/sale/${made.id}`}>{t("sell.done")}</Link>
        </div>
      ) : (
        <>
          <p className={s.lead}>{t("sell.lead")}</p>
          <form className={clsx(s.form, s.block)} onSubmit={(e) => { e.preventDefault(); ask.mutate(); }}>
            <Field label={t("sell.words")}>
              <textarea className={s.input} required minLength={3} maxLength={2000} value={words} placeholder={t("sell.wordsHint")} onChange={(e) => setWords(e.target.value)} />
            </Field>
            <div><button className={clsx(s.btn, s.btnLine)} disabled={ask.isPending}><Sparkles size={20} aria-hidden /> {ask.isPending ? t("sell.filling") : t("sell.fill")}</button></div>
            {ask.isError && <p className={s.err} role="alert">{t("sell.agentOff")}</p>}
          </form>
          <SellForm key={JSON.stringify(draft)} draft={draft ?? EMPTY} me={me} onMade={setMade} />
        </>
      )}
    </>
  );
}

function SellForm({ draft, me, onMade }: { draft: ListingDraft; me: User; onMade: (l: Listing) => void }) {
  const t = useTranslations();
  const qc = useQueryClient();
  const [mode, setMode] = useState<Mode>(draft.mode ?? "sale");
  const [price, setPrice] = useState(draft.price_uzs ?? 0);
  const save = useMutation({
    mutationFn: (body: unknown) => api<Listing>("/listings", { method: "POST", body }),
    onSuccess: (l) => {
      qc.invalidateQueries({ queryKey: ["listings"] });
      onMade(l);
      window.scrollTo({ top: 0 });
    },
  });
  return (
    <form
      className={clsx(s.form, s.block)}
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const text = (k: string) => String(f.get(k) ?? "").trim();
        save.mutate({
          mode, price_uzs: price, category: text("category"), condition: text("condition"), title: text("title"), description: text("description"), city: text("city"),
          brand: text("brand") || null, size: text("size") || null, phone: text("phone") || null, telegram: text("telegram") || null,
        });
      }}
    >
      <fieldset className={s.checks}>
        <legend>{t("sell.mode")}</legend>
        {(["sale", "rent"] as const).map((m) => <label key={m} className={s.check}><input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} />{t(`sell.${m}`)}</label>)}
      </fieldset>
      <div className={s.two}>
        <Field label={t("sell.category")}>
          <select className={s.input} name="category" required defaultValue={draft.category ?? ""}>
            <option value="" disabled />
            {GEAR.map((k) => <option key={k} value={k}>{t(`sale.category.${k}`)}</option>)}
          </select>
        </Field>
        <Field label={t("sell.condition")}>
          <select className={s.input} name="condition" defaultValue={draft.condition ?? ("good" satisfies Condition)}>
            {CONDITIONS.map((k) => <option key={k} value={k}>{t(`sale.condition.${k}`)}</option>)}
          </select>
        </Field>
      </div>
      <Field label={t("sell.name")}><input className={s.input} name="title" required minLength={3} maxLength={100} defaultValue={draft.title ?? ""} /></Field>
      <Field label={<>{mode === "rent" ? t("sell.priceDay") : t("sell.price")}, {t("common.som")}</>}><PriceInput value={price} onChange={setPrice} required /></Field>
      <div className={s.two}>
        <Field label={t("sell.size")}><input className={s.input} name="size" maxLength={40} defaultValue={draft.size ?? ""} /></Field>
        <Field label={t("sell.brand")}><input className={s.input} name="brand" maxLength={40} defaultValue={draft.brand ?? ""} /></Field>
      </div>
      <Field label={t("sell.city")}><input className={s.input} name="city" maxLength={40} defaultValue="Toshkent" autoComplete="address-level2" /></Field>
      <Field label={<>{t("sell.description")} ({t("common.optional")})</>}><textarea className={s.input} name="description" maxLength={3000} defaultValue={draft.description ?? ""} /></Field>
      <div className={s.two}>
        <Field label={t("sell.phone")}><input className={s.input} name="phone" type="tel" defaultValue={phoneText(me.phone ?? "")} autoComplete="tel" placeholder="+998 90 123 45 67" /></Field>
        <Field label={t("sell.telegram")}><input className={s.input} name="telegram" defaultValue={me.telegram ?? ""} autoCapitalize="none" autoCorrect="off" placeholder="username" /></Field>
      </div>
      <p className={s.meta}>{t("sell.contact")}</p>
      <ErrorLine error={save.error} />
      <div className={s.bar}><button className={clsx(s.btn, s.btnGo)} disabled={save.isPending}><Check size={20} aria-hidden /> {t("sell.publish")}</button></div>
    </form>
  );
}
