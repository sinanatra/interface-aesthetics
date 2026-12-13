import { Marked } from "marked";
import { base } from "$app/paths";
import { pageIn, titleOf, SITE, HOME, SITE_URL, LANGS } from "$lib/content";
import { imageSize } from "./image-size";

const isExternal = (href) => /^https?:\/\//.test(href);
const target = (href) =>
  isExternal(href) ? ' target="_blank" rel="noopener"' : "";
const isBlank = (t) => t.type === "br" || (t.type === "text" && !t.text.trim());
const isLinkedImage = (t) =>
  t.type === "link" && t.tokens.length === 1 && t.tokens[0].type === "image";
const isImage = (t) => t.type === "image" || isLinkedImage(t);
const isImageRow = (tokens) =>
  tokens.some(isImage) && tokens.every((t) => isImage(t) || isBlank(t));

const WIDTHS = { small: "33%", medium: "50%", large: "75%" };

const ARENA_SIZE = 400;

function arenaKey(href) {
  const cdn = href.match(
    /^https:\/\/d2w9rnfcy7mm78\.cloudfront\.net\/(\d+\/original_[^?]+)/,
  );
  if (cdn) return cdn[1];
  const resized = href.match(/^https:\/\/images\.are\.na\/([^?]+)/);
  if (!resized) return null;
  try {
    return JSON.parse(Buffer.from(resized[1], "base64").toString()).key;
  } catch {
    return null;
  }
}

function lowRes(href) {
  const key = arenaKey(href);
  if (!key) return href;
  const edits = {
    resize: {
      width: ARENA_SIZE,
      height: ARENA_SIZE,
      fit: "inside",
      withoutEnlargement: true,
    },
    webp: { quality: 75 },
    jpeg: { quality: 75 },
    rotate: null,
  };
  const json = JSON.stringify({ bucket: "arena_images", key, edits });
  return `https://images.are.na/${Buffer.from(json).toString("base64")}?bc=0`;
}

function figure({ href, title, text, size }, link) {
  const [alt, option = ""] = text.split("|").map((s) => s.trim());
  const width = WIDTHS[option] ?? (/^\d+%$/.test(option) ? option : null);
  const style = width ? ` style="width: ${width}"` : "";
  const ratio = size
    ? ` style="aspect-ratio: ${size.width} / ${size.height}"`
    : "";
  const cors = isExternal(href) ? " cross-origin" : "";
  const label =
    link && title ? `<a href="${link}"${target(link)}>${title}</a>` : title;
  const caption = label ? `<figcaption>${label}</figcaption>` : "";
  return `<figure role="img" aria-label="${alt}"${style}><dither-dither src="${href}"${cors}${ratio}></dither-dither>${caption}</figure>`;
}

// Internal links get the page's language: /readings → /it/readings.
const markedFor = (lang) => new Marked({
  async: true,
  breaks: true,
  walkTokens(token) {
    if (token.type === "image") token.href = lowRes(token.href);
    const pending =
      token.type === "image"
        ? imageSize(token.href).then((size) => (token.size = size))
        : null;
    if (token.type === "image" && token.href.startsWith("/")) {
      token.href = base + token.href;
    }
    if (token.type === "link" && /^\/(?!\/)/.test(token.href)) {
      const local = /^\/(en|it)(\/|$)/.test(token.href);
      token.href = base + (local ? "" : `/${lang}`) + token.href;
    }
    return pending;
  },
  renderer: {
    link({ href, title, tokens }) {
      const t = title ? ` title="${title}"` : "";
      return `<a href="${href}"${t}${target(href)}>${this.parser.parseInline(tokens)}</a>`;
    },
    paragraph({ tokens }) {
      if (!isImageRow(tokens)) return false;
      const figures = tokens
        .filter(isImage)
        .map((t) =>
          t.type === "image" ? figure(t) : figure(t.tokens[0], t.href),
        );
      return figures.length > 1
        ? `<div class="images">${figures.join("")}</div>\n`
        : `${figures[0]}\n`;
    },
    blockquote({ tokens }) {
      const inline =
        tokens.length === 1 && tokens[0].type === "paragraph"
          ? tokens[0].tokens
          : null;
      const split = inline?.findLastIndex((t) => t.type === "br") ?? -1;
      if (split < 0) return false;
      const quote = this.parser.parseInline(inline.slice(0, split));
      const source = this.parser.parseInline(inline.slice(split + 1));
      return `<blockquote><p>${quote}</p><footer>${source}</footer></blockquote>\n`;
    },
    br() {
      return '<br><span class="indent"></span>';
    },
    image(token) {
      return figure(token);
    },
  },
});

function describe(md) {
  const text = md
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => /^[^#>!\[\-`<]/.test(block) && block.length > 40);
  const plain = (text ?? "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[_*`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 160
    ? plain.slice(0, plain.lastIndexOf(" ", 157)) + "…"
    : plain;
}

const coverOf = (md) =>
  [...md.matchAll(/!\[[^\]]*\]\((\S+)/g)]
    .map((m) => m[1])
    .find((href) => isExternal(href) && !/\.(mp4|webm|mov)\b/.test(href));

const parsers = Object.fromEntries(LANGS.map((l) => [l, markedFor(l)]));

export async function getPage(slug, lang) {
  const md = pageIn(slug, lang);
  if (md === undefined) return null;
  const title = titleOf(md);
  return {
    slug,
    lang,
    title,
    headTitle: slug === HOME ? SITE : `${title} * ${SITE}`,
    description: describe(md),
    cover: (slug !== HOME && coverOf(md)) || `${SITE_URL}${base}/cover.png`,
    html: await parsers[lang].parse(md),
  };
}
