<script>
  import { onMount } from "svelte";
  import { base } from "$app/paths";
  import { goto } from "$app/navigation";
  import { SITE, SITE_URL, LANGS, FALLBACK_LANG } from "$lib/content";

  let { data } = $props();

  // Runs as soon as the static page loads, before the app starts.
  const pick = `(navigator.languages || [navigator.language || ""]).map(function (l) { return String(l).slice(0, 2).toLowerCase(); }).filter(function (l) { return ${JSON.stringify(LANGS)}.indexOf(l) > -1; })[0] || ${JSON.stringify(FALLBACK_LANG)}`;
  const target = (lang) => `${base}/${lang}${data.rest}`;
  const absolute = (lang) => `${SITE_URL}/${lang}${data.rest}`;
  const script = `<script>location.replace(${JSON.stringify(base + "/")} + (${pick}) + ${JSON.stringify(data.rest)} + location.search + location.hash)<\/script>`;

  // Client-side navigation to this page does not run the inline script.
  onMount(() => {
    const lang =
      navigator.languages
        ?.map((l) => l.slice(0, 2).toLowerCase())
        .find((l) => LANGS.includes(l)) ?? FALLBACK_LANG;
    goto(target(lang) + location.search + location.hash, { replaceState: true });
  });
</script>

<svelte:head>
  <title>{SITE}</title>
  <meta name="robots" content="noindex" />
  {#each LANGS as lang}
    <link rel="alternate" hreflang={lang} href={absolute(lang)} />
  {/each}
  {@html script}
  <noscript><meta http-equiv="refresh" content="0; url={target(FALLBACK_LANG)}" /></noscript>
</svelte:head>

<noscript>
  <p>
    {#each LANGS as lang}<a href={target(lang)}>{lang.toUpperCase()}</a> {/each}
  </p>
</noscript>
