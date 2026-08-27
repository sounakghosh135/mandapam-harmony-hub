import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Each page is its own lazily-loaded chunk, so clicking a nav item used to
    // wait on a network round-trip. Preloading on hover/touch-intent fetches
    // the chunk before the click, and caching it for a while stops repeat
    // fetches when moving back and forth between pages.
    defaultPreload: "intent",
    defaultPreloadDelay: 30,
    defaultPreloadStaleTime: 30_000,
    // Keep the old page on screen briefly instead of flashing a blank frame.
    defaultPendingMs: 300,
    defaultPendingMinMs: 200,
  });


  return router;
};
