export type User = { id: number; username: string; role: "user" | "admin"; locale: string; has_email: boolean; email_verified: boolean;
  phone: string | null; telegram: string | null; photo: string | null; ski_years: number | null; snowboard_years: number | null; hobbies: string | null;
};
export type Registered = { user: User; recovery_code: string };
export type Severity = "info" | "warning" | "danger";
export type Alert = {
  id: number; title: string; text: string; severity: Severity; lang: string; resort: string | null; author: string | null;
  status: "unconfirmed" | "confirmed" | "archived" | "expired"; confirmations: number; needed: number; confirmed_by_me: boolean;
  expires_at: string | null; created_at: string;
};
export type Category = "news" | "event" | "resort" | "gear" | "technique" | "safety" | "history" | "other";
export type ArticleCard = {
  id: number; title: string; summary: string; category: Category; lang: string; resort: string | null; author: string | null;
  status: "debate" | "published" | "rejected"; approvals: number; rejections: number; needed: number;
  debate_ends_at: string | null; published_at: string | null; created_at: string;
};
export type Vote = "approve" | "reject";
export type Article = ArticleCard & { text: string; source_url: string | null; agent_notes: string[]; my_vote: Vote | null };
export type Comment = { id: number; username: string; body: string; created_at: string };
export type NewsPage = { alerts: Alert[]; articles: ArticleCard[] };
export type Submission = { kind: "article" | "alert"; id: number; status: string; tracking: string; reason?: string | null };
export type Target = "article" | "alert" | "comment" | "listing" | "instructor" | "trip" | "review";
export type Complaint = {
  id: number; target_type: Target; target_id: number; target_title: string; reason: string; status: "open" | "upheld" | "dismissed";
  supporters: number; opponents: number; needed: number; my_vote: boolean | null; resolution: string | null; closes_at: string; created_at: string;
};
export type Waiting = { kind: string; id: number; text: string; attempts: number };
export const GEAR = ["ski", "snowboard", "boots", "bindings", "poles", "helmet", "goggles", "jacket", "pants", "gloves", "protection", "bag", "other"] as const;
export type Gear = (typeof GEAR)[number];
export const CONDITIONS = ["new", "like_new", "good", "used"] as const;
export type Condition = (typeof CONDITIONS)[number];
export type Mode = "sale" | "rent";
export type ListingStatus = "active" | "reserved" | "closed";
export type Listing = {
  id: number; owner: string; mode: Mode; category: Gear; title: string; description: string; brand: string | null; size: string | null;
  condition: Condition; price_uzs: number; price_unit: string; city: string; photos: string[]; status: ListingStatus; mine: boolean; created_at: string;
};
export type ListingDraft = {
  mode: Mode | null; category: Gear | null; title: string | null; description: string | null; brand: string | null; size: string | null;
  condition: Condition | null; price_uzs: number | null; missing: string[];
};
export type Contact = { phone: string | null; telegram: string | null };
export type PriceRow = { title: string; hours: number; people: number; price_uzs: number };
export type Discipline = "ski" | "snowboard";
export type Lang = "uz" | "ru" | "en";
export type Availability = "available" | "busy" | "off_season";
export type Instructor = {
  id: number; name: string; photo: string | null; disciplines: Discipline[]; languages: Lang[]; resorts: string[]; experience_years: number;
  bio: string; hourly_uzs: number; prices: PriceRow[]; availability: Availability; verified: boolean; rating: number | null; reviews_count: number; mine: boolean;
};
export type MyProfile = Instructor & { phone: string; telegram: string | null };
export type Review = { id: number; username: string; stars: number; text: string; created_at: string };
export type Person = {
  user_id: number; username: string; owner: boolean; me: boolean; has_car: boolean; free_seats: number; message: string; photo: string | null;
  ski_years: number | null; snowboard_years: number | null; hobbies: string | null; phone: string | null; telegram: string | null;
};
export type Trip = {
  id: number; resort: string; starts_at: string; meeting_point: string; size: number; people: number; cars: number; free_seats: number; need_seats: number;
  note: string; my_status: "owner" | "member" | "asked" | "declined" | null; owner: string | null; members: Person[]; requests_count: number; requests: Person[];
};
export type Car = { has_car: boolean; free_seats: number };
export type NoticeKind = "asked" | "accepted" | "declined" | "removed" | "left" | "changed" | "cancelled";
export type Notice = { id: number; kind: NoticeKind; trip_id: number; actor: string; starts_at: string; meeting_point: string; created_at: string; read: boolean; open: boolean };
export type JoinRequest = { trip_id: number; user_id: number; username: string; photo: string | null; starts_at: string; meeting_point: string; full: boolean };
export type Notices = { unread: number; requests: JoinRequest[]; items: Notice[] };
export type Telegram = { bot: string | null; linked: boolean };
export type Page<T> = { items: T[]; total: number };
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type PendingAction = { tool: string; args: Record<string, unknown>; summary: [string, string][] };
export type ChatReply = { reply: string; pending_action: PendingAction | null; tools: string[]; done: boolean | null };
