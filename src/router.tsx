import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // This ERP is an auth-gated client app: its screens read the local/cloud
    // store and the session in the browser. Server-rendering them produced
    // markup that never matched the hydrated tree (the auth redirect swaps the
    // whole shell), which React 19 throws on in production — that throw is what
    // rendered "This page didn't load" on the published site.
    defaultSsr: false,
  });


  return router;
};
