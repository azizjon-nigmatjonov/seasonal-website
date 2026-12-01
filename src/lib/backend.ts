import "server-only";

export const BACKEND_URL = (process.env.BACKEND_URL ?? "http://127.0.0.1:8420").replace(/\/$/, "");

/** Shows the gateway that the request comes from this website. Empty in development. */
export const edgeHeaders = (): Record<string, string> => (process.env.EDGE_TOKEN ? { "x-edge-token": process.env.EDGE_TOKEN } : {});
