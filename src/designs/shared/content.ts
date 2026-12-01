import gearData from "@/data/gear.json";
import pricesData from "@/data/prices.json";
import placesData from "@/data/places.json";
import trailsData from "@/data/trails.json";

/*
 * REAL: trails, prices, places, gear (see docs/research).
 * SAMPLE: every person, post, vote, listing and ride below. They show how the
 * pages look when people use them, and the previews say so on screen.
 */

export type Level = "green" | "blue" | "red";
export const trails = trailsData.map((t) => ({ ...t, level: t.level as Level, text: t.desc.en }));
export type Trail = (typeof trails)[number];
export const gear = gearData;
export const places = placesData;
export const prices = pricesData.amirsoy;
export const RESORT_PHONE = "+998 71 200-22-90";

export type View = "news" | "articles" | "learn" | "sale";
export const VIEWS: { id: View; label: string }[] = [
  { id: "news", label: "News" },
  { id: "articles", label: "Articles" },
  { id: "learn", label: "Learn" },
  { id: "sale", label: "Sale" },
];

export type Severity = "danger" | "warning" | "info";
export type Alert = {
  id: number;
  severity: Severity;
  kind: "closed" | "ice" | "queue";
  title: string;
  text: string;
  line: number | null; // the trail it is about
  lift: string | null;
  by: string;
  ago: string;
  confirmations: number;
};
export const alerts: Alert[] = [
  {
    id: 1,
    severity: "danger",
    kind: "closed",
    title: "Upper gondola stopped: strong wind",
    text: "Staff at the mid-station say the top is closed until at least 14:00. The lower lifts run.",
    line: null,
    lift: "Amirsoy Express",
    by: "rider_one",
    ago: "18 min ago",
    confirmations: 4,
  },
  {
    id: 2,
    severity: "warning",
    kind: "ice",
    title: "Tango is bare ice below the trees",
    text: "Hard ice on the last third. Edges don't hold. Take Papa instead.",
    line: 9,
    lift: null,
    by: "rider_two",
    ago: "1 h ago",
    confirmations: 7,
  },
];

export type News = { id: number; title: string; text: string; when: string; by: string };
export const news: News[] = [
  {
    id: 1,
    title: "Amirsoy posts first snow on the lower slopes",
    text: "The resort's channel showed snow on 27 November. An opening date is not announced.",
    when: "27 Nov",
    by: "rider_three",
  },
  {
    id: 2,
    title: "Galvasay rentals are opening for the season",
    text: "Two of the rentals on the road to Amirsoy are preparing gear this week.",
    when: "25 Nov",
    by: "rider_four",
  },
  {
    id: 3,
    title: "Shared cars: where people meet this winter",
    text: "Buyuk Ipak Yuli metro at 6:30 is again the most used meeting point.",
    when: "24 Nov",
    by: "rider_one",
  },
];

export type Debate = {
  id: number;
  title: string;
  text: string;
  by: string;
  approve: number;
  reject: number;
  left: string;
  elapsed: number; // 0 to 1 of the day
  note: string;
};
export const debates: Debate[] = [
  {
    id: 1,
    title: "Rentals in Galvasay cost half of the resort's price",
    text: "I compared four rentals on the road. A full set is about 170 000 so'm on a weekday, against 345 000 at the resort. The gear is older: check the edges.",
    by: "rider_four",
    approve: 4,
    reject: 1,
    left: "9 h left",
    elapsed: 0.62,
    note: "Prices have no photo or date",
  },
  {
    id: 2,
    title: "Beginners should skip the summit on day one",
    text: "Papa is marked blue but it is 3.5 km long. Learn on the Oscar lanes first, then go up.",
    by: "rider_five",
    approve: 6,
    reject: 0,
    left: "2 h left",
    elapsed: 0.91,
    note: "Opinion, not a fact",
  },
];

export type Article = { id: number; title: string; summary: string; tag: string; minutes: number };
export const articles: Article[] = [
  {
    id: 1,
    title: "What a first day at Amirsoy costs",
    summary: "Training pass, full rental and a two-hour group lesson: 935 000 so'm on a weekday.",
    tag: "Prices",
    minutes: 4,
  },
  {
    id: 2,
    title: "Papa, the 3.5 km way down",
    summary: "The old service road is the longest trail and the usual first run from the top.",
    tag: "Trails",
    minutes: 3,
  },
  {
    id: 3,
    title: "Why Tango is red on the map and blue on the site",
    summary: "It drops 342 m in 860 m. We did the arithmetic: 40 percent.",
    tag: "Trails",
    minutes: 2,
  },
  {
    id: 4,
    title: "Used snowboard: seven things to check",
    summary: "Edges, base, binding inserts, delamination, length, flex, and the seller's story.",
    tag: "Gear",
    minutes: 6,
  },
];

export type Instructor = {
  id: number;
  name: string;
  discipline: "Ski" | "Snowboard" | "Ski, snowboard";
  languages: string;
  years: number;
  stars: number;
  reviews: number;
  hourly: number;
  status: "available" | "busy";
  statusText: string;
  look: 1 | 2 | 3 | 4;
  about: string;
  priceList: [string, number][];
};
const list = (hour: number): [string, number][] => [
  ["1 hour, one person", hour],
  ["2 hours, one person", Math.round((hour * 1.8) / 10000) * 10000],
  ["2 hours, up to 4 people", hour * 3],
  ["Whole day, 5 hours", hour * 4],
];
export const instructors: Instructor[] = [
  {
    id: 1, name: "Sample Instructor A", discipline: "Snowboard", languages: "Uzbek, Russian",
    years: 8, stars: 4.9, reviews: 31, hourly: 500000, status: "available",
    statusText: "Free this weekend", look: 1,
    about: "Teaches first-day riders and first carved turns.", priceList: list(500000),
  },
  {
    id: 2, name: "Sample Instructor B", discipline: "Ski", languages: "Russian, English",
    years: 14, stars: 4.8, reviews: 52, hourly: 700000, status: "busy",
    statusText: "Booked until Monday", look: 2,
    about: "Children from five years and parallel turns for adults.", priceList: list(700000),
  },
  {
    id: 3, name: "Sample Instructor C", discipline: "Ski, snowboard", languages: "Uzbek",
    years: 4, stars: 4.6, reviews: 9, hourly: 350000, status: "available",
    statusText: "Free on weekdays", look: 3,
    about: "Small groups of friends, up to four people.", priceList: list(350000),
  },
  {
    id: 4, name: "Sample Instructor D", discipline: "Snowboard", languages: "Uzbek, English",
    years: 6, stars: 4.7, reviews: 18, hourly: 450000, status: "available",
    statusText: "Free today", look: 4,
    about: "Women's groups and nervous beginners.", priceList: list(450000),
  },
];
export const SAMPLE_PHONE = "+998 90 000-00-00";

export type Art = "board" | "skis" | "boots" | "helmet" | "goggles" | "jacket";
export type Listing = {
  id: number; mode: "sale" | "rent"; art: Art; title: string; size: string;
  condition: string; price: number; by: string; place: string;
};
export const listings: Listing[] = [
  { id: 1, mode: "sale", art: "board", title: "All-mountain board with bindings", size: "158 cm", condition: "Good", price: 3900000, by: "rider_two", place: "Chilonzor" },
  { id: 2, mode: "rent", art: "skis", title: "Carving skis, set to your weight", size: "170 cm", condition: "Good", price: 120000, by: "rider_six", place: "Yunusobod" },
  { id: 3, mode: "sale", art: "boots", title: "Snowboard boots, one season", size: "EU 42", condition: "Like new", price: 1400000, by: "rider_five", place: "Mirobod" },
  { id: 4, mode: "sale", art: "goggles", title: "Goggles with a spare lens", size: "One size", condition: "Like new", price: 650000, by: "rider_three", place: "Yakkasaroy" },
  { id: 5, mode: "rent", art: "jacket", title: "Waterproof jacket and pants", size: "L", condition: "Good", price: 90000, by: "rider_one", place: "Sergeli" },
  { id: 6, mode: "sale", art: "helmet", title: "Helmet, never crashed", size: "56 to 58 cm", condition: "Good", price: 400000, by: "rider_four", place: "Chilonzor" },
  { id: 7, mode: "rent", art: "board", title: "Beginner board, soft", size: "152 cm", condition: "Used", price: 100000, by: "rider_two", place: "Olmazor" },
  { id: 8, mode: "sale", art: "skis", title: "Children's skis with bindings", size: "120 cm", condition: "Used", price: 900000, by: "rider_six", place: "Yunusobod" },
];

export type Ride = { id: number; from: string; when: string; seats: number; share: number; by: string };
export const rides: Ride[] = [
  { id: 1, from: "Buyuk Ipak Yuli metro", when: "Sat 06:30", seats: 2, share: 70000, by: "rider_one" },
  { id: 2, from: "Chilonzor metro", when: "Sun 07:00", seats: 1, share: 80000, by: "rider_five" },
];

export const NEEDED = 5;

/** 500000 -> "500 000", with spaces that don't break. */
export function som(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
}
