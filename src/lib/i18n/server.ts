import { createTranslator } from "use-intl/core";
import type { Locale } from "./config";
import { getMessages } from "./messages";

export async function getTranslator(locale: Locale) {
  return createTranslator({ locale, messages: await getMessages(locale) });
}
