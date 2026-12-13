import { slugs } from "$lib/content";

export const entries = () => [{ path: "" }, ...slugs().map((path) => ({ path }))];

export const load = ({ params }) => ({ rest: params.path ? `/${params.path}` : "/" });
