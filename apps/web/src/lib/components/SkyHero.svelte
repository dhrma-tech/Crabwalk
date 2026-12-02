<script lang="ts">
	import type { Snippet } from 'svelte';
	import { istHours, phaseAt, type Phase } from '#lib/journal/sky.ts';
	import Crabby from './Crabby.svelte';

	// Discover hero (redesign §4.2): a postcard whose sky follows Ratnagiri time (dawn, day, golden hour, night),
	// with hills, a drifting sea and Crabby on the shore. Decorative layers are aria-hidden; the heading and the
	// children (search, chips) sit on top. Waves pause under reduced motion and data saver.
	let { heading, children }: { heading: string; children?: Snippet } = $props();

	const SKIES: Record<
		Phase,
		{
			top: string;
			bottom: string;
			sun: string;
			hills: [string, string];
			sea: string;
			ink: 'dark' | 'light';
		}
	> = {
		dawn: {
			top: '#ffc9a0',
			bottom: '#fde7d2',
			sun: '#ff9f6b',
			hills: ['#e7a98a', '#c98468'],
			sea: '#2a8c8f',
			ink: 'dark'
		},
		day: {
			top: '#9fd9e6',
			bottom: '#eaf7f4',
			sun: '#ffd25e',
			hills: ['#8fbf7a', '#5d8a4a'],
			sea: '#1b6f75',
			ink: 'dark'
		},
		golden: {
			top: '#ffb36b',
			bottom: '#ffe0b0',
			sun: '#ff7e45',
			hills: ['#d98a5f', '#b4462b'],
			sea: '#134e57',
			ink: 'dark'
		},
		night: {
			top: '#1b2a4a',
			bottom: '#3b4a8c',
			sun: '#f5ede2',
			hills: ['#2b3c60', '#1f2c4a'],
			sea: '#13233f',
			ink: 'light'
		}
	};
	const sky = SKIES[phaseAt(istHours())];
</script>

<div
	class="sky print-card relative isolate overflow-hidden rounded-[28px] px-5 pt-6 pb-28 lg:px-8 lg:pt-8 lg:pb-32"
	style:--top={sky.top}
	style:--bottom={sky.bottom}
	data-ink={sky.ink}
>
	<svg
		class="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 w-full lg:h-36"
		viewBox="0 0 400 120"
		preserveAspectRatio="none"
		aria-hidden="true"
	>
		<circle cx="320" cy="34" r="20" fill={sky.sun} opacity=".9" />
		<path d="M0 70q60-34 120-14t110-18 90 8 80-6v80H0z" fill={sky.hills[0]} />
		<path d="M0 86q70-22 150-8t130-10 120 6v46H0z" fill={sky.hills[1]} />
		<rect y="92" width="400" height="28" fill={sky.sea} />
	</svg>
	<div
		class="waves pointer-events-none absolute inset-x-0 bottom-3 -z-10 h-6"
		aria-hidden="true"
	></div>
	<span class="crab pointer-events-none absolute bottom-6 left-[12%] -z-10" aria-hidden="true"
		><Crabby size={54} follow={false} /></span
	>

	<div class="flex flex-col gap-4">
		<p
			class={[
				'type-display-xl text-balance',
				sky.ink === 'light' ? 'text-white' : 'text-[#1f2c3b]'
			]}
		>
			{heading}
		</p>
		{@render children?.()}
	</div>
</div>

<style>
	.sky {
		background: linear-gradient(180deg, var(--top), var(--bottom));
	}
	.waves {
		width: calc(100% + 40px);
		background: rgb(255 255 255 / 0.55);
		mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='14'%3E%3Cpath d='M0 7q10-6 20 0t20 0' fill='none' stroke='%23000' stroke-width='2'/%3E%3C/svg%3E")
			0 0 / 40px 14px repeat-x;
	}
	@media (prefers-reduced-motion: no-preference) {
		.waves {
			animation: drift var(--dur-ambient) linear infinite;
		}
		.crab {
			animation: stroll 18s ease-in-out infinite alternate;
		}
	}
	:global(html[data-lite]) .waves,
	:global(html[data-lite]) .crab {
		animation: none;
	}
	@keyframes drift {
		to {
			transform: translateX(-40px);
		}
	}
	@keyframes stroll {
		to {
			translate: 55vw 0;
		}
	}
	@media (width >= 1024px) {
		@keyframes stroll {
			to {
				translate: 30vw 0;
			}
		}
	}
</style>
