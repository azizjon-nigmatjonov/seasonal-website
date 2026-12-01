"use client";

import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { MutationCache, QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider, type Persister } from "@tanstack/react-query-persist-client";
import { useState } from "react";
import { Toaster } from "sonner";
import { IntlProvider } from "use-intl";
import { ApiError } from "@/lib/api/client";
import type { Locale } from "@/lib/i18n/config";
import type { Messages } from "@/lib/i18n/messages";

const DAY = 24 * 60 * 60 * 1000;
// Public pages only: on the mountain the last copy is better than a blank page.
const KEPT = new Set(["news", "meetups", "articles", "instructors", "listings"]);

const nothing: Persister = { persistClient: async () => {}, restoreClient: async () => undefined, removeClient: async () => {} };

function makePersister(): Persister {
  try {
    if (typeof window === "undefined" || !window.localStorage) return nothing;
    return createSyncStoragePersister({ storage: window.localStorage, key: "seasonal", throttleTime: 1000 });
  } catch {
    return nothing;
  }
}

function makeClient() {
  const client: QueryClient = new QueryClient({
    mutationCache: new MutationCache({
      // The session ended on the server: show the page as a guest sees it.
      onError: (e) => {
        if (e instanceof ApiError && e.code === "not_authenticated") client.setQueryData(["me"], null);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: DAY,
        retry: (count, e) => !(e instanceof ApiError && e.status >= 400 && e.status < 500) && count < 2,
      },
    },
  });
  return client;
}

export function Providers({ locale, messages, children }: { locale: Locale; messages: Messages; children: React.ReactNode }) {
  const [client] = useState(makeClient);
  const [persister] = useState(makePersister);
  return (
    <IntlProvider locale={locale} messages={messages} timeZone="Asia/Tashkent">
      <PersistQueryClientProvider
        client={client}
        persistOptions={{
          persister,
          maxAge: DAY,
          buster: "1",
          dehydrateOptions: {
            shouldDehydrateQuery: (q) =>
              q.state.status === "success" && KEPT.has(String(q.queryKey[0])) && !["mine", "me"].includes(String(q.queryKey[1])),
          },
        }}
      >
        {children}
        <Toaster
          position="top-center"
          mobileOffset={{ top: "calc(env(safe-area-inset-top) + 12px)" }}
          toastOptions={{ style: { borderRadius: 0, border: "2px solid var(--ink)", background: "#fff", color: "var(--ink)", font: "600 1rem/1.4 var(--font-text)" }, actionButtonStyle: { borderRadius: 0, background: "var(--orange-deep)", color: "#fff", minHeight: 44, padding: "0 14px", fontWeight: 700 } }}
        />
      </PersistQueryClientProvider>
    </IntlProvider>
  );
}
