<script>
  import { base } from "$app/paths";
  import { page } from "$app/state";
  import ErrorPage from "$lib/components/ErrorPage.svelte";
</script>

<ErrorPage home="{base}/{page.params.lang}/" />
