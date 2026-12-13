export const SITE = "Interface Aesthetics";
export const HOME = "about";
export const SITE_URL = "https://interface-aesthetics.giacomo.website";

export const LANGS = ["en", "it"];
export const FALLBACK_LANG = "en";

const files = import.meta.glob("/content/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const MARKER = /^<!--\s*(en|it)\s*-->[ \t]*$/gm;

function split(md) {
  const markers = [...md.matchAll(MARKER)];
  if (!markers.length) return Object.fromEntries(LANGS.map((l) => [l, md]));
  const shared = md.slice(0, markers[0].index);
  const blocks = {};
  markers.forEach((m, i) => {
    const end = markers[i + 1]?.index ?? md.length;
    blocks[m[1]] = shared + md.slice(m.index + m[0].length, end).trim() + "\n";
  });
  const fallback = blocks[FALLBACK_LANG] ?? Object.values(blocks)[0];
  return Object.fromEntries(LANGS.map((l) => [l, blocks[l] ?? fallback]));
}

export const pages = Object.fromEntries(
  Object.entries(files).map(([path, md]) => [
    path.slice("/content/".length, -".md".length),
    split(md),
  ]),
);

export const pageIn = (slug, lang) => pages[slug]?.[lang];

export const titleOf = (md) => md.match(/^#\s+(.+)$/m)?.[1].trim() ?? "";

export const slugs = () => Object.keys(pages);

function folder(name, lang) {
  const prefix = name + "/";
  return slugs()
    .filter(
      (slug) =>
        slug.startsWith(prefix) && !slug.slice(prefix.length).includes("/"),
    )
    .sort()
    .map((slug) => ({
      slug,
      number: slug.slice(prefix.length).match(/^(\d+)-/)?.[1] ?? "",
      title: titleOf(pageIn(slug, lang)),
    }));
}

export const lessons = (lang) => folder("lessons", lang);
export const editions = (lang) => folder("editions", lang).reverse();

export const inLang = (path, lang) =>
  path.replace(/^\/(en|it)(?=\/|$)/, `/${lang}`);
