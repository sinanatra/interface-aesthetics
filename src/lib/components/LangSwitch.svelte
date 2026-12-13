<script>
  import { base } from "$app/paths";
  import { LANGS, inLang } from "$lib/content";

  let { lang, path } = $props();

  const NAMES = { en: "English", it: "Italiano" };
  const other = $derived(LANGS.find((l) => l !== lang));
</script>

<a
  href="{base}{inLang(path, other)}{path === `/${lang}` ? '/' : ''}"
  hreflang={other}
  data-sveltekit-noscroll
  lang={other}
  aria-label={NAMES[other]}
  class="absolute top-[var(--space)] right-[var(--space)] z-20"
  >{other.toUpperCase()}</a
>
