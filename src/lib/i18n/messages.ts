import type { Locale } from "./config";
import type { Messages } from "./messages/en";

export type { Messages };

const load: Record<Locale, () => Promise<Messages>> = {
  uz: () => import("./messages/uz").then((m) => m.default),
  ru: () => import("./messages/ru").then((m) => m.default),
  en: () => import("./messages/en").then((m) => m.default),
};

export const getMessages = (locale: Locale) => load[locale]();
