<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { formatINR } from '#lib/format.ts';
	import ScrollProgress from '../ScrollProgress.svelte';

	// Ready-made itineraries (team) first, then approved community routes, as wide cards (Report 2 §9.1, T-30):
	// a mini route line (one dot per place stop, a gap between days), days, budget. `row` = a sideways scroll row
	// with a scroll pill (Discover, user 2026-11-03; the parent carries `scroll-scope`) instead of the grid.
	let {
		items,
		row = false
	}: {
		row?: boolean;
		items: {
			id: string;
			href: string;
			title: string;
			days: number;
			readyMade: boolean;
			places: number;
			perDay?: number[];
			budget?: number | null;
			highlights: string[];
		}[];
	} = $props();
</script>

<ul
	class={row
		? 'scroll-row -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 lg:mx-0 lg:scroll-px-0 lg:gap-5 lg:px-0'
		: 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5'}
	data-testid="itineraries-list"
>
	{#each items as it (it.id)}
		<li class={row ? 'w-75 shrink-0 snap-start lg:w-90' : undefined}>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- href built server-side from a known route + slug -->
			<a
				href={it.href}
				class="print-card flex h-full flex-col gap-3 overflow-hidden rounded-[22px] bg-surface p-4 text-text no-underline transition-transform duration-(--dur-state) ease-(--ease-spring) motion-safe:hover:-translate-y-1 motion-safe:hover:-rotate-[0.6deg]"
			>
				<!-- Redesign §4.5: a route postcard, the coast as a dotted line with a postmark per stop. -->
				<div class="-mx-4 -mt-4 bg-linear-to-b from-alphonso-50 to-lagoon-50 px-4 pt-4 pb-3">
					{#if it.perDay?.some((n) => n)}
						<div class="flex items-center gap-3" aria-hidden="true">
							{#each it.perDay as n, d (d)}
								{#if n}
									<span class="flex flex-1 items-center">
										{#each { length: n }, i (i)}
											{#if i}<span class="h-0 flex-1 border-t-2 border-dotted border-laterite"
												></span>{/if}
											<span
												class="size-3.5 shrink-0 rounded-full border-2 border-laterite bg-surface shadow-[0_0_0_2px_var(--alphonso-50)]"
											></span>
										{/each}
									</span>
								{/if}
							{/each}
						</div>
					{/if}
				</div>
				<span class="type-h3">{it.title}</span>
				<span class="type-small text-text-2">
					{[
						m.plan_n_days({ n: it.days }),
						m.itin_places({ n: it.places }),
						it.budget && m.itin_budget({ amount: formatINR(it.budget) }),
						it.readyMade ? m.itin_ready_made() : m.itin_community()
					]
						.filter(Boolean)
						.join(' · ')}
				</span>
				{#if it.highlights.length}<span class="type-small text-text-2"
						>{it.highlights.join(' · ')}</span
					>{/if}
			</a>
		</li>
	{/each}
</ul>
{#if row}<ScrollProgress />{/if}
