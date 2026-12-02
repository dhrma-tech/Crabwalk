<script lang="ts">
	// Brand mark: the Crabby crab silhouette and `Crabwalk` in Gloock (the landing wordmark, redesign §2), laterite crab, ink word.
	// Decorative: the link around it carries the name.
	import Crabby from './CrabbyMark.svelte';

	let { size = 32, wordmark = false }: { size?: number; wordmark?: boolean } = $props();
</script>

<span class="flex shrink-0 items-center gap-1 text-kokum" aria-hidden="true">
	<Crabby {size} />
	{#if wordmark}<span class="wordmark leading-none text-text" lang="en">Crabwalk</span>{/if}
</span>

<style>
	.wordmark {
		font: 400 26px/30px var(--font-display);
		letter-spacing: -0.02em;
	}
</style>
