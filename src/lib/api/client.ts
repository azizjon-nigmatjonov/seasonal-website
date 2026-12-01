export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    public detail?: unknown,
  ) {
    super(code);
    this.name = "ApiError";
  }
}

/** FastAPI validation errors (422) become `invalid_<field>`, e.g. `invalid_email`. */
function codeFor(status: number, detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (status === 422 && Array.isArray(detail)) {
    const loc = (detail[0] as { loc?: unknown[] } | undefined)?.loc;
    const field = loc?.[loc.length - 1];
    if (typeof field === "string") return `invalid_${field}`;
  }
  return `http_${status}`;
}

type Options = { method?: string; body?: unknown; signal?: AbortSignal };

export async function api<T>(path: string, { method = "GET", body, signal }: Options = {}): Promise<T> {
  const form = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal,
      credentials: "same-origin",
      headers: body !== undefined && !form ? { "Content-Type": "application/json" } : undefined,
      body: form ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError(0, "network_error");
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const detail = (data as { detail?: unknown } | null)?.detail;
    throw new ApiError(res.status, codeFor(res.status, detail), detail);
  }
  return data as T;
}

export function errorCode(error: unknown): string {
  return error instanceof ApiError ? error.code : "generic";
}
