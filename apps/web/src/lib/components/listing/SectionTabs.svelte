<script lang="ts">
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';

	// Detail pages on phones (redesign §4.3): sticky jump tabs under the top bar, so a long page is one tap from
	// each part. Only sections present on the page are listed; the one in view is highlighted.
	let { items }: { items: { id: string; label: string }[] } = $props();

	let present = $state<{ id: string; label: string }[]>([]);
	let current = $state('');
	onMount(() => {
		present = items.filter((i) => document.getElementById(i.id));
		const io = new IntersectionObserver(
			(es) => {
				for (const e of es) if (e.isIntersecting) current = e.target.id;
			},
			{ rootMargin: '-35% 0px -55% 0px' }
		);
		for (const i of present) io.observe(document.getElementById(i.id)!);
		return () => io.disconnect();
	});
</script>

{#if present.length > 1}
	<nav
		aria-label={m.sections_label()}
		class="sticky top-[calc(var(--bar-h)+env(safe-area-inset-top))] z-10 -mx-5 order-1 overflow-x-auto bg-bg/95 px-5 py-2 lg:hidden"
	>
		<ul class="flex gap-2">
			{#each present as i (i.id)}
				<li>
					<a
						href="#{i.id}"
						class={[
							'flex min-h-10 items-center rounded-full border-[1.5px] px-4 type-small font-semibold whitespace-nowrap no-underline transition-colors duration-(--dur-state)',
							current === i.id
								? 'border-text bg-text text-bg'
								: 'border-border-strong/50 bg-surface text-text'
						]}
						aria-current={current === i.id ? 'true' : undefined}>{i.label}</a
					>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
