import { LANGS, HOME } from "$lib/content";
import { getPage } from "$lib/server/render";

// /it/ rather than /it, so the page is built as it/index.html next to the
// it/ folder of the other pages.
export const trailingSlash = "always";

export const entries = () => LANGS.map((lang) => ({ lang }));

export async function load({ params }) {
  return { page: await getPage(HOME, params.lang), home: true };
}
