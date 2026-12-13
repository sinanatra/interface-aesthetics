import { FALLBACK_LANG } from "$lib/content";

export const handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) =>
      html.replace("%lang%", event.params.lang ?? FALLBACK_LANG),
  });
