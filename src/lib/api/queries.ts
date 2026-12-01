"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { api, ApiError } from "./client";
import type {
  Alert, Article, ArticleCard, Comment, Complaint, Contact, Instructor, Listing, MyProfile, NewsPage, Notices, Page, Review,
  Submission, Target, Telegram, Trip, User, Vote, Waiting,
} from "./types";

export function query(params: Record<string, string | number | boolean | null | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  const s = q.toString();
  return s ? `?${s}` : "";
}

const never = () => () => {};

/**
 * Parts of a page hydrate one after another. Data that another part (or the
 * copy kept on the phone) has already loaded must not appear in a part that is
 * still hydrating, or it differs from the server's HTML.
 */
function useLive<T>(options: UseQueryOptions<T>): UseQueryResult<T> {
  const hydrated = useSyncExternalStore(never, () => true, () => false);
  const q = useQuery<T>(options);
  if (hydrated) return q;
  return { ...q, data: undefined, error: null, status: "pending", isPending: true, isLoading: true, isSuccess: false, isError: false } as UseQueryResult<T>;
}

/** null: a guest. Undefined: not known yet. */
export const useMe = () =>
  useLive({
    queryKey: ["me"],
    queryFn: () => api<User | null>("/auth/me").catch((e) => {
      if (e instanceof ApiError && e.status === 401) return null;
      throw e;
    }),
    staleTime: 5 * 60_000,
  });

export const useNews = () => useLive({ queryKey: ["news"], queryFn: () => api<NewsPage>("/news"), refetchInterval: 60_000 });
export const useTrips = () => useLive({ queryKey: ["trips"], queryFn: () => api<Trip[]>("/trips") });
export const useTrip = (id: number) => useLive({ queryKey: ["trip", id], queryFn: () => api<Trip>(`/trips/${id}`), refetchInterval: 30_000 });
/** Looked at again on return: a request may have been answered in Telegram meanwhile. */
export const useNotices = (on: boolean) =>
  useLive({ queryKey: ["notices"], queryFn: () => api<Notices>("/notifications"), enabled: on, refetchInterval: 30_000, refetchOnWindowFocus: "always" });
/** A bot, if this server has one, and whether this account is connected to it. */
export const useTelegram = (userId: number | undefined, waits = false) =>
  useLive<Telegram>({
    queryKey: ["telegram", userId],
    queryFn: () => api<Telegram>("/telegram"),
    enabled: !!userId,
    refetchOnWindowFocus: "always",
    refetchInterval: (q) => (waits && !q.state.data?.linked ? 3000 : false),
  });
/** A code lives 20 minutes on the server; here it is renewed in time. */
export const useTelegramLink = (userId: number | undefined, lang: string) =>
  useLive<{ url: string }>({
    queryKey: ["telegram", userId, "link", lang],
    queryFn: () => api<{ url: string }>("/telegram/link", { method: "POST", body: { lang } }),
    enabled: !!userId,
    staleTime: 8 * 60_000,
    gcTime: 10 * 60_000,
    refetchInterval: 8 * 60_000,
  });
export const useDebates = () => useLive({ queryKey: ["debates"], queryFn: () => api<Article[]>("/debates") });
export const useArticles = (p: { category?: string; q?: string; limit?: number }) =>
  useLive({ queryKey: ["articles", p], queryFn: () => api<Page<ArticleCard>>(`/articles${query(p)}`), placeholderData: (d) => d });
export const useArticle = (id: number) => useLive({ queryKey: ["article", id], queryFn: () => api<Article>(`/articles/${id}`) });
export const useComments = (id: number) =>
  useLive({ queryKey: ["comments", id], queryFn: () => api<Comment[]>(`/articles/${id}/comments`) });
export const useComplaints = () => useLive({ queryKey: ["complaints"], queryFn: () => api<Complaint[]>("/complaints") });
export const useListings = (p: { mode?: string; category?: string; q?: string; sort?: string; limit?: number }) =>
  useLive({ queryKey: ["listings", p], queryFn: () => api<Page<Listing>>(`/listings${query(p)}`), placeholderData: (d) => d });
export const useListing = (id: number) => useLive({ queryKey: ["listing", id], queryFn: () => api<Listing>(`/listings/${id}`) });
export const useMyListings = (on: boolean) =>
  useLive({ queryKey: ["listings", "mine"], queryFn: () => api<Listing[]>("/listings/mine"), enabled: on });
export const useInstructors = (p: { discipline?: string; available?: boolean; sort?: string }) =>
  useLive({ queryKey: ["instructors", p], queryFn: () => api<Page<Instructor>>(`/instructors${query(p)}`), placeholderData: (d) => d });
export const useInstructor = (id: number) =>
  useLive({ queryKey: ["instructor", id], queryFn: () => api<Instructor>(`/instructors/${id}`) });
export const useMyInstructor = (on: boolean) =>
  useLive({ queryKey: ["instructors", "me"], queryFn: () => api<MyProfile | null>("/instructors/me"), enabled: on });
export const useReviews = (id: number) =>
  useLive({ queryKey: ["reviews", id], queryFn: () => api<Review[]>(`/instructors/${id}/reviews`) });
export const useBlocked = (on: boolean) =>
  useLive({ queryKey: ["blocked"], queryFn: () => api<Complaint[]>("/admin/blocked"), enabled: on });
export const useWaiting = (on: boolean) =>
  useLive({ queryKey: ["waiting"], queryFn: () => api<Waiting[]>("/admin/waiting"), enabled: on });

const DONE = new Set(["off_topic", "unconfirmed", "confirmed", "debate", "published", "rejected", "blocked", "deleted", "expired"]);
export const useSubmission = (s: Submission | null) =>
  useLive({
    queryKey: ["submission", s?.tracking],
    queryFn: () => api<Submission>(`/submissions/${s!.kind}/${s!.tracking}`),
    enabled: !!s && !DONE.has(s.status),
    initialData: s ?? undefined,
    refetchInterval: (q) => (q.state.data && DONE.has(q.state.data.status) ? false : 2500),
  });

function put<T extends { id: number }>(qc: QueryClient, key: string, item: T) {
  qc.setQueryData([key, item.id], item);
}

export function useConfirmAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api<Alert>(`/alerts/${id}/confirm`, { method: "POST" }),
    onSuccess: (a) =>
      qc.setQueryData<NewsPage>(["news"], (d) => d && { ...d, alerts: d.alerts.map((x) => (x.id === a.id ? a : x)) }),
  });
}
export function useVote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, value }: { id: number; value: Vote }) =>
      api<Article>(`/articles/${id}/vote`, { method: "POST", body: { value } }),
    onSuccess: (a) => {
      put(qc, "article", a);
      qc.setQueryData<Article[]>(["debates"], (d) => d?.map((x) => (x.id === a.id ? a : x)));
    },
  });
}
export function useComment(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => api<Comment>(`/articles/${id}/comments`, { method: "POST", body: { body } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", id] }),
  });
}
export function useComplain() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { target_type: Target; target_id: number; reason: string }) =>
      api<Complaint>("/complaints", { method: "POST", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["complaints"] }),
  });
}
export function useComplaintVote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, support }: { id: number; support: boolean }) =>
      api<Complaint>(`/complaints/${id}/vote`, { method: "POST", body: { support } }),
    onSuccess: (c) => {
      qc.setQueryData<Complaint[]>(["complaints"], (d) => d?.map((x) => (x.id === c.id ? c : x)));
      if (c.status !== "open") qc.invalidateQueries();
    },
  });
}
/** Everything done to a trip answers with the trip as it is now. */
export function useTripAction(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ path, method = "POST", body }: { path: string; method?: "POST" | "PUT"; body?: unknown }) => api<Trip>(`/trips/${id}${path}`, { method, body }),
    onSuccess: (trip, { path }) => {
      put(qc, "trip", trip);
      const answered = /^\/people\/(\d+)\//.exec(path);
      if (answered)
        qc.setQueryData<Notices>(["notices"], (n) => {
          const requests = n?.requests.filter((r) => r.trip_id !== id || r.user_id !== Number(answered[1]));
          return n && requests && { ...n, requests, unread: n.unread - (n.requests.length - requests.length) };
        });
      qc.invalidateQueries({ queryKey: ["trips"] });
      qc.invalidateQueries({ queryKey: ["notices"] });
    },
    // Somebody else was faster: show how it is now.
    onError: () => {
      qc.invalidateQueries({ queryKey: ["trip", id] });
      qc.invalidateQueries({ queryKey: ["notices"] });
    },
  });
}
export const useContact = (kind: "listings" | "instructors", id: number) =>
  useMutation({ mutationFn: () => api<Contact>(`/${kind}/${id}/contact`, { method: "POST" }) });
