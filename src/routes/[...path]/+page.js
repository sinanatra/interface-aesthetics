import { slugs } from "$lib/content";

// The site root and the old addresses without a language (/readings,
// /lessons/01-key-safes) send the reader to the browser's language.
export const entries = () => [{ path: "" }, ...slugs().map((path) => ({ path }))];

export const load = ({ params }) => ({ rest: params.path ? `/${params.path}` : "/" });
