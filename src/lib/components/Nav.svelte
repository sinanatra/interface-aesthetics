<script>
  import { base } from "$app/paths";
  import { SITE, LANGS, inLang } from "$lib/content";

  let { lang, lessons, editions, path } = $props();

  const other = $derived(LANGS.find((l) => l !== lang));
  const NAMES = { en: "English", it: "Italiano" };
  const links = [
    { slug: "readings", title: "Readings" },
    { slug: "case-study", title: "Case Study" },
    // { slug: "resources", title: "Resources" },
  ];
  const link = (slug) => ({
    href: `${base}/${lang}/${slug}`,
    "aria-current": path === `/${lang}/${slug}` ? "page" : undefined,
  });
</script>

<nav class="mb-line md:sticky md:top-[var(--space)] md:mb-0 md:self-start">
  <a href="{base}/{lang}/" class="mb-line block">{SITE}</a>
  <ol class="mb-line">
    {#each lessons as lesson}
      <li>
        <a {...link(lesson.slug)} class="flex gap-space">
          <span class="pt-[3px] text-small text-muted">{lesson.number}</span>
          <span>{lesson.title}</span>
        </a>
      </li>
    {/each}
  </ol>
  <ul class="mb-line">
    {#each links as { slug, title }}
      <li><a {...link(slug)}>{title}</a></li>
    {/each}
  </ul>
  {#if editions.length}
    <p class="text-muted">Editions</p>
    <ul class="mb-line">
      {#each editions as edition}
        <li><a {...link(edition.slug)}>{edition.title}</a></li>
      {/each}
    </ul>
  {/if}
  <p class="flex gap-space">
    <a {...link("about")} aria-label="About">*</a>
    <a
      href="{base}{inLang(path, other)}{path === `/${lang}` ? '/' : ''}"
      hreflang={other}
      lang={other}
      aria-label={NAMES[other]}>{other.toUpperCase()}</a
    >
  </p>
</nav>
