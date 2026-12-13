import { lessons, editions } from "$lib/content";

export function load({ params }) {
  return {
    lang: params.lang,
    lessons: lessons(params.lang),
    editions: editions(params.lang),
  };
}
