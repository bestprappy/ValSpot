import { isServer, QueryClient } from "@tanstack/react-query";

const DEFAULT_STALE_TIME_MS = 60 * 1000;

function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Avoid refetching immediately after hydration on the client.
        staleTime: DEFAULT_STALE_TIME_MS,
        retry: 1,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Server: a fresh client per request so data never leaks between users.
 * Browser: one shared client, so React suspending during the first render
 * does not throw the cache away.
 */
export function getQueryClient(): QueryClient {
  if (isServer) {
    return makeQueryClient();
  }
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
