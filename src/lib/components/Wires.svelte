<script>
  import { onMount } from "svelte";
  import { easeCubicInOut } from "d3-ease";
  import { interpolate } from "d3-interpolate";
  import { scaleLinear } from "d3-scale";
  import { line } from "d3-shape";
  import { SITE } from "$lib/content";
  import drawing from "../../../design/wires.svg?raw";

  const IN_FRONT = [296.4, -273.5];
  const PLUGGED = [343.1, -300.2];
  const APPROACH = 0.75;
  const SAMPLES = 80;
  const SWAY = 14;

  const progress = scaleLinear([0, 0.8], [0, 1]).clamp(true);
  const approach = interpolate([0, 0], IN_FRONT);
  const push = interpolate(IN_FRONT, PLUGGED);

  const offset = (k) =>
    k < APPROACH
      ? approach(easeCubicInOut(k / APPROACH))
      : push((k - APPROACH) / (1 - APPROACH));

  let section;
  let host;
  let scrolled = $state(false);

  onMount(() => {
    const moving = host.querySelectorAll(".moving");
    const cable = host.querySelector("#cable path");
    const length = cable.getTotalLength();
    const points = Array.from({ length: SAMPLES }, (_, i) => {
      const s = i / (SAMPLES - 1);
      const { x, y } = cable.getPointAtLength(s * length);
      return { x, y, s };
    });

    const update = () => {
      const r = section.getBoundingClientRect();
      const k = progress(-r.top / (r.height - innerHeight));
      const [dx, dy] = offset(k);
      const sway = Math.sin(k * Math.PI) * SWAY;
      scrolled = k > 0.02;
      for (const shape of moving) shape.setAttribute("transform", `translate(${dx} ${dy})`);
      const bent = points.map(({ x, y, s }) => [
        x + dx * (1 - s) ** 2 + sway * Math.sin(s * Math.PI),
        y + dy * (1 - s) ** 2,
      ]);
      cable.setAttribute("d", line()(bent));
    };

    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  });
</script>

<section bind:this={section} class="relative bg-cover text-ink">
  <div
    class="sticky top-0 flex h-screen flex-col items-center justify-center gap-half overflow-hidden p-space"
  >
    <h1 class="relative z-10 text-center text-main">{SITE}</h1>

    <div
      bind:this={host}
      class="drawing min-h-0 w-full max-w-136 flex-1"
      aria-hidden="true"
    >
      {@html drawing}
    </div>

    <p
      class="pointer-events-none absolute bottom-2 z-10 animate-bounce text-small transition-opacity duration-300"
      class:opacity-0={scrolled}
    >
      scroll down
    </p>
  </div>
</section>

<style>
  section {
    height: 400vh;
    margin-bottom: -100vh;
  }

  .drawing > :global(svg) {
    width: 100%;
    height: 100%;
    overflow: visible;
  }
</style>
