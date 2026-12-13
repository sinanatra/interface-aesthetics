import { error } from "@sveltejs/kit";
import { slugs, LANGS } from "$lib/content";
import { getPage } from "$lib/server/render";

export const entries = () =>
  LANGS.flatMap((lang) => slugs().map((slug) => ({ lang, slug })));

export async function load({ params }) {
  const page = await getPage(params.slug, params.lang);
  if (!page) error(404, "Not found");
  return { page, home: false };
}
