<script>
  import { page } from "$app/state";
  import { SITE_URL, LANGS } from "$lib/content";

  let { data } = $props();

  const rest = $derived(page.params.slug ? `/${page.params.slug}` : "/");
  const href = (lang) => SITE_URL + (lang ? `/${lang}` : "") + rest;
</script>

<svelte:head>
  <title>{data.page.headTitle}</title>
  <meta name="description" content={data.page.description} />
  <link rel="canonical" href={href(data.page.lang)} />
  {#each LANGS as lang}
    <link rel="alternate" hreflang={lang} href={href(lang)} />
  {/each}
  <link rel="alternate" hreflang="x-default" href={href()} />
  <meta property="og:title" content={data.page.headTitle} />
  <meta property="og:description" content={data.page.description} />
  <meta property="og:url" content={href(data.page.lang)} />
  <meta property="og:image" content={data.page.cover} />
  <meta property="og:locale" content={data.page.lang === "it" ? "it_IT" : "en_GB"} />
</svelte:head>

<article class={["md", data.home && "[&>h1:first-child]:hidden"]}>
  {@html data.page.html}
</article>
