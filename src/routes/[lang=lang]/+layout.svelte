<script>
  import { page } from "$app/state";
  import { dither } from "$lib/dither";
  import Wires from "$lib/components/Wires.svelte";
  import Nav from "$lib/components/Nav.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import LangSwitch from "$lib/components/LangSwitch.svelte";

  let { data, children } = $props();

  // Keeps <html lang> right after switching language without a reload.
  $effect(() => {
    document.documentElement.lang = data.lang;
  });

  // `base` is relative while prerendering, so the path comes from the params.
  const path = $derived(
    `/${data.lang}` + (page.params.slug ? `/${page.params.slug}` : ""),
  );
</script>

<div class="min-h-screen bg-paper font-serif text-ink">
  {#if path === `/${data.lang}`}<Wires />{/if}
  <div class="shadow-up-large relative grid bg-paper p-space md:page-grid min-h-dvh">
    <LangSwitch lang={data.lang} {path} />
    <Nav lang={data.lang} lessons={data.lessons} editions={data.editions} {path} />
    <main use:dither>
      {@render children()}
    </main>
  </div>
  <Footer />
</div>
