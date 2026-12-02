<script lang="ts" module>
	import type { Category } from './CategoryIcon.svelte';

	export type Kind = 'stay' | 'eatery' | 'dish';
	type Motif = Category | Kind;
	// Redesign §2 "no-photo state": a full-colour postcard per category, never "Photo coming soon". Each motif has
	// its own sky; the art is drawn for a 160 × 100 frame and cropped from the bottom centre, so the ground stays in
	// every shape (4:5 card, 96 px square, 3:1 band). Fixed art colours: a printed postcard looks the same at night.
	const SKY: Record<Motif, [string, string]> = {
		beach: ['#ffd29a', '#bfe6ea'],
		backwater: ['#ffe3b0', '#cde9d6'],
		stay: ['#ffcf94', '#f7b3a0'],
		fort: ['#ffc98f', '#f39a6e'],
		temple: ['#ffd9a8', '#f6a58a'],
		museum: ['#ffe0b2', '#e9a98c'],
		cave: ['#e9d8c4', '#c9b29b'],
		dish: ['#ffe9b8', '#ffc66b'],
		waterfall: ['#d6efe3', '#a6d8cf'],
		viewpoint: ['#ffcf9a', '#a9d3e0'],
		village: ['#ffe2ae', '#f2b98a'],
		orchard: ['#fff0c2', '#cfe8b4'],
		market: ['#ffe0a6', '#f7b07c'],
		eatery: ['#ffe6b0', '#f8c17a']
	};
</script>

<script lang="ts">
	// No stock photos (CLAUDE.md §2): a designed postcard for the listing's category in the Konkan palette.
	// `label` adds a small postmark stamp (kept for the existing call sites; `'lg'` = from lg up only).
	let {
		category,
		kind,
		label = true
	}: { category?: Category; kind?: Kind; label?: boolean | 'lg' } = $props();

	const motif = $derived<Motif>(kind ?? category ?? 'beach');
	const sky = $derived(SKY[motif] ?? SKY.beach);
	const id = $props.id();
	const sea = $derived(
		['beach', 'backwater', 'fort', 'viewpoint', 'cave'].includes(motif) ? 'sea' : 'land'
	);
</script>

<div class="np relative h-full w-full overflow-hidden" data-motif={motif}>
	<svg
		viewBox="0 0 160 100"
		preserveAspectRatio="xMidYMax slice"
		class="absolute inset-0 h-full w-full"
		aria-hidden="true"
	>
		<defs>
			<linearGradient id="{id}s" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color={sky[0]} />
				<stop offset="1" stop-color={sky[1]} />
			</linearGradient>
		</defs>
		<rect width="160" height="100" fill="url(#{id}s)" />
		<!-- sun with a halo, two gulls -->
		<circle cx="118" cy="26" r="15" fill="#fff4d6" opacity=".55" />
		<circle cx="118" cy="26" r="9" fill="#ffb347" />
		<path
			d="M30 22q3-3 6 0q3-3 6 0M46 14q2-2 4 0q2-2 4 0"
			fill="none"
			stroke="#1f2c3b"
			stroke-width="1.1"
			stroke-linecap="round"
			opacity=".55"
		/>
		<!-- far hills -->
		<path d="M0 58q20-14 42-8t40-10 44 8 34-6v58H0z" fill="#7fa88a" opacity=".55" />
		{#if sea === 'sea'}
			<rect y="60" width="160" height="40" fill="#2a8c8f" />
			<path
				d="M8 68q6-3 12 0t12 0M52 74q6-3 12 0t12 0M100 66q6-3 12 0t12 0M120 80q6-3 12 0t12 0M20 84q6-3 12 0t12 0"
				fill="none"
				stroke="#bfe6ea"
				stroke-width="1.2"
				stroke-linecap="round"
			/>
		{:else}
			<path d="M0 62q40-10 80-2t80-4v44H0z" fill="#5d8a4a" />
			<path d="M0 74q50-8 90 0t70-2v28H0z" fill="#4a7a2c" />
		{/if}

		{#if motif === 'beach'}
			<path d="M0 86q50-10 100-2t60-4v20H0z" fill="#f3d9a6" />
			<path d="M34 92q-2-22 10-40" fill="none" stroke="#7a4a2a" stroke-width="2.6" />
			<path
				d="M44 52q-12-6-22 2M44 52q-2-12-14-14M44 52q8-10 20-8M44 52q12 2 16 12"
				fill="none"
				stroke="#2f6b3a"
				stroke-width="3.2"
				stroke-linecap="round"
			/>
			<path d="M118 90l10-12 10 12z" fill="#b4462b" />
			<path d="M128 78v14" stroke="#7a4a2a" stroke-width="1" />
		{:else if motif === 'fort'}
			<path d="M0 100V74q30-8 60-4l10 30z" fill="#8a4a2e" />
			<path
				d="M50 72V50h6v-5h5v5h6v-5h5v5h6v-5h5v5h6v22z M70 72v-8a4 4 0 0 1 8 0v8z"
				fill="#b4462b"
				fill-rule="evenodd"
			/>
			<path d="M50 72h45v4H50z" fill="#7a2c18" />
			<path d="M86 45V34l9 3-9 3" fill="#f4b740" />
		{:else if motif === 'temple'}
			<path d="M0 90h160v10H0z" fill="#e8c9a0" />
			<path d="M62 90V66h36v24z" fill="#f2e3c8" />
			<path d="M66 66l4-10 4-4 6-18 6 18 4 4 4 10z" fill="#d9785a" />
			<path d="M80 34V22l9 3-9 3" fill="#b4462b" />
			<path d="M76 90v-12a4 4 0 0 1 8 0v12z" fill="#7a2c18" />
			<path d="M54 90h52v-3H54z" fill="#b4462b" />
		{:else if motif === 'waterfall'}
			<path d="M40 100V40q12-10 26-4v64zM94 100V36q14-8 26 4v60z" fill="#4a6a5a" />
			<path d="M66 38h28v62H66z" fill="#bfe6ea" />
			<path
				d="M72 40v56M80 38v60M88 40v56"
				stroke="#ffffff"
				stroke-width="1.6"
				stroke-dasharray="6 4"
				class="fall"
			/>
			<ellipse cx="80" cy="96" rx="26" ry="5" fill="#ffffff" opacity=".6" />
		{:else if motif === 'viewpoint'}
			<path d="M80 100V62q30-8 80 0v38z" fill="#8a4a2e" />
			<path d="M120 62V36h8v26z" fill="#ffffff" />
			<path d="M120 42h8v5h-8zM120 52h8v5h-8z" fill="#b4462b" />
			<path d="M118 36h12l-6-6z" fill="#1f2c3b" />
			<path d="M128 33l20-6v12z" fill="#ffd66b" opacity=".6" />
		{:else if motif === 'backwater'}
			<path d="M0 100V78q30 4 50-6l10 28zM160 100V76q-30 2-46-6l-8 30z" fill="#3f6e34" />
			<path d="M64 84q16 6 32 0l-4 6H68z" fill="#7a4a2a" />
			<path d="M80 84V68l10 12z" fill="#fff4d6" />
		{:else if motif === 'cave'}
			<path d="M20 100V58q60-34 120 0v42z" fill="#8a6a50" />
			<path d="M54 100V76q26-22 52 0v24z" fill="#2c211a" />
			<path d="M20 100V58q60-34 120 0" fill="none" stroke="#5e4634" stroke-width="2" />
		{:else if motif === 'museum'}
			<path d="M32 92V58h96v34z" fill="#c9584a" />
			<path d="M28 58l52-18 52 18z" fill="#8e2f56" />
			<path
				d="M42 92V72a6 6 0 0 1 12 0v20zM64 92V72a6 6 0 0 1 12 0v20zM86 92V72a6 6 0 0 1 12 0v20zM108 92V72a6 6 0 0 1 12 0v20z"
				fill="#fff0d6"
			/>
			<path d="M24 92h112v6H24z" fill="#7a2c18" />
		{:else if motif === 'village' || motif === 'stay'}
			<path d="M60 100l20-24 12 24z" fill="#c26a3a" />
			<path d="M30 90V72h40v18z M100 90V70h36v20z" fill="#f2e3c8" />
			<path d="M26 72l24-14 24 14z M96 70l22-14 22 14z" fill="#b4462b" />
			<path d="M44 90v-10h8v10zM112 90v-10h8v10z" fill="#7a2c18" />
			<path d="M58 78h6v6h-6zM124 76h6v6h-6z" fill={motif === 'stay' ? '#ffd66b' : '#2a8c8f'} />
			{#if motif === 'stay'}<path
					d="M150 92q-2-20 6-34M156 58q-10-4-16 2M156 58q6-8 14-4"
					fill="none"
					stroke="#2f6b3a"
					stroke-width="2.6"
					stroke-linecap="round"
				/>{/if}
		{:else if motif === 'orchard'}
			{#each [24, 64, 104, 144] as x (x)}
				<path d="M{x} 94v-12" stroke="#7a4a2a" stroke-width="2.4" />
				<circle cx={x} cy="74" r="12" fill="#3f6e34" />
				<circle cx={x - 4} cy="72" r="2.4" fill="#f4b740" />
				<circle cx={x + 5} cy="77" r="2.4" fill="#f4b740" />
			{/each}
		{:else if motif === 'market'}
			{#each [[14, '#b4462b'], [62, '#2a8c8f'], [110, '#8e2f56']] as [x, c] (x)}
				<path d="M{x} 70h40l-4 8H{(x as number) + 4}z" fill={c as string} />
				<path d="M{(x as number) + 4} 78h32v14H{(x as number) + 4}z" fill="#f2e3c8" />
				<circle cx={(x as number) + 14} cy="86" r="4" fill="#f4b740" />
				<circle cx={(x as number) + 26} cy="86" r="4" fill="#d9785a" />
			{/each}
		{:else}
			<!-- dish / eatery: a thali on a banana leaf -->
			<path d="M10 100q40-34 140-20v20z" fill="#3f8a3a" />
			<ellipse cx="80" cy="88" rx="40" ry="12" fill="#e9e2d6" />
			<ellipse cx="80" cy="86" rx="34" ry="9" fill="#fbf6ef" />
			<circle cx="66" cy="84" r="5" fill="#f4b740" />
			<circle cx="80" cy="82" r="5" fill="#d9785a" />
			<circle cx="94" cy="84" r="5" fill="#8e2f56" />
			<ellipse cx="80" cy="90" rx="10" ry="3" fill="#ffffff" />
			<path
				d="M70 70q-3-5 0-10M80 68q-3-5 0-10M90 70q-3-5 0-10"
				fill="none"
				stroke="#ffffff"
				stroke-width="1.4"
				stroke-linecap="round"
				opacity=".8"
				class="steam"
			/>
		{/if}
	</svg>
	{#if label}<span class={['stamp', label === 'lg' && 'max-lg:hidden']} aria-hidden="true"
			><span>Konkan</span></span
		>{/if}
</div>

<style>
	.np::after {
		/* paper grain over the print */
		content: '';
		position: absolute;
		inset: 0;
		opacity: 0.08;
		pointer-events: none;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
	}
	.stamp {
		position: absolute;
		right: 10px;
		top: 10px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 1.5px dashed rgb(31 44 59 / 0.45);
		rotate: -12deg;
		font: 600 8px/1 var(--font-body);
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: rgb(31 44 59 / 0.6);
	}
	@media (prefers-reduced-motion: no-preference) {
		.fall {
			animation: fall 1.4s linear infinite;
		}
		.steam {
			animation: steam 2.4s ease-in-out infinite;
		}
	}
	@keyframes fall {
		to {
			stroke-dashoffset: -20;
		}
	}
	@keyframes steam {
		50% {
			transform: translateY(-2px);
			opacity: 0.4;
		}
	}
</style>
