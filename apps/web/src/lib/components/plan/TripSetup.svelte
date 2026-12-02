<script lang="ts">
	import { track } from '#lib/track.ts';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import LocateFixed from '@lucide/svelte/icons/locate-fixed';
	import Sparkles from '@lucide/svelte/icons/sparkles';
	import User from '@lucide/svelte/icons/user';
	import Heart from '@lucide/svelte/icons/heart';
	import Users from '@lucide/svelte/icons/users';
	import Baby from '@lucide/svelte/icons/baby';
	import Sunset from '@lucide/svelte/icons/sunset';
	import Footprints from '@lucide/svelte/icons/footprints';
	import Zap from '@lucide/svelte/icons/zap';
	import Wallet from '@lucide/svelte/icons/wallet';
	import Gem from '@lucide/svelte/icons/gem';
	import Crown from '@lucide/svelte/icons/crown';
	import InfinityIcon from '@lucide/svelte/icons/infinity';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import { untrack } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { msg } from '#lib/msg.ts';
	import { formatINR } from '#lib/format.ts';
	import Button from '../Button.svelte';
	import Segmented from '../Segmented.svelte';
	import CategoryIcon from '../CategoryIcon.svelte';

	// Trip setup (redesign §4.4): three short screens of big tiles instead of one long form. Every question has a
	// default, and "Generate plan" shows on every screen once a start point is set, so the fastest path is
	// start point → Generate. Same inputs and API as before (POST /api/trips/{id}/generate); again = replace the
	// itinerary, after a confirm. Order still follows FRONTEND §7.8 (days → start → group → budget → interests →
	// pace → Standout).
	type Start = { label: string; type: string; lon: number; lat: number };
	export type SetupValues = {
		days: number;
		start_date: string | null;
		start: { label: string; lon: number; lat: number } | null;
		group_type: 'family' | 'couple' | 'solo' | 'friends' | null;
		people: number | null;
		budget: number | null;
		interests: string[];
		pace: 'relaxed' | 'balanced' | 'packed' | null;
		standout: boolean;
		diet: 'veg' | 'non_veg' | 'jain' | null;
	};
	let {
		tripId,
		starts,
		tomorrow,
		values,
		hasStops,
		ondone
	}: {
		tripId: string;
		starts: Start[];
		tomorrow: string;
		values: SetupValues;
		hasStops: boolean;
		ondone: () => void | Promise<void>;
	} = $props();

	const CATS = [
		'beach',
		'fort',
		'temple',
		'waterfall',
		'viewpoint',
		'backwater',
		'cave',
		'museum',
		'village',
		'market',
		'orchard'
	] as const;
	const GROUPS = [
		{ value: 'solo', icon: User },
		{ value: 'couple', icon: Heart },
		{ value: 'friends', icon: Users },
		{ value: 'family', icon: Baby }
	] as const;
	const PACES = [
		{ value: 'relaxed', icon: Sunset },
		{ value: 'balanced', icon: Footprints },
		{ value: 'packed', icon: Zap }
	] as const;
	const TIERS = [
		{ budget: 8000, label: m.wiz_tier_simple, hint: m.wiz_tier_simple_hint, icon: Wallet },
		{ budget: 15000, label: m.wiz_tier_comfort, hint: m.wiz_tier_comfort_hint, icon: Gem },
		{ budget: 35000, label: m.wiz_tier_treat, hint: m.wiz_tier_treat_hint, icon: Crown },
		{ budget: null, label: m.wiz_tier_free, hint: m.wiz_tier_free_hint, icon: InfinityIcon }
	];
	const STEPS = [m.wiz_step1, m.wiz_step2, m.wiz_step3];

	// A snapshot of the trip's inputs; the workspace remounts this section per trip.
	const v = untrack(() => values);
	const firstDay = untrack(() => tomorrow);
	// A start point that isn't a station or bus stand was the traveller's own location.
	const ownStart = untrack(() => !!v.start && !starts.some((s) => s.label === v.start!.label));
	let step = $state(0);
	let days = $state(v.days);
	let startDate = $state(v.start_date && v.start_date >= firstDay ? v.start_date : firstDay);
	let startQuery = $state(ownStart ? '' : (v.start?.label ?? ''));
	let gps = $state<{ lon: number; lat: number } | null>(
		ownStart && v.start ? { lon: v.start.lon, lat: v.start.lat } : null
	);
	let group = $state<'family' | 'couple' | 'solo' | 'friends'>(v.group_type ?? 'family');
	let people = $state(v.people ?? 2);
	let budget = $state(v.budget ?? 15000);
	let noBudget = $state(v.start != null && v.budget == null);
	let interests = $state<string[]>([...v.interests]);
	let pace = $state<'relaxed' | 'balanced' | 'packed'>(v.pace ?? 'balanced');
	let standout = $state(v.standout);
	let diet = $state<'' | 'veg' | 'non_veg' | 'jain'>(v.diet ?? '');
	let status = $state<'idle' | 'busy' | 'error' | 'gps'>('idle');

	let gpsLabel = $state(ownStart && v.start ? v.start.label : '');
	const start = $derived(
		gps
			? { label: gpsLabel || m.plan_my_location(), ...gps }
			: starts.find((s) => s.label === startQuery.trim())
	);
	const tier = $derived(noBudget ? null : budget);

	function useGps() {
		navigator.geolocation?.getCurrentPosition(
			(p) => {
				gps = { lon: p.coords.longitude, lat: p.coords.latitude };
				gpsLabel = '';
				startQuery = '';
			},
			() => (status = 'gps'),
			{ enableHighAccuracy: false, timeout: 15000, maximumAge: 0 }
		);
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!start) return;
		if (hasStops && !confirm(m.plan_regenerate_confirm())) return;
		status = 'busy';
		const res = await fetch(`/api/trips/${tripId}/generate`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				days,
				start_date: startDate,
				start: { label: start.label, lon: start.lon, lat: start.lat },
				group_type: group,
				people,
				budget: noBudget ? null : budget,
				interests,
				pace,
				standout,
				diet: diet || null
			})
		}).catch(() => null);
		if (!res?.ok) {
			status = 'error';
			return;
		}
		status = 'idle';
		track('plan_generate', { days });
		await ondone();
	}

	const round =
		'flex size-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-text/15 bg-surface text-text transition-[transform,background-color] duration-(--dur-press) hover:bg-surface-2 active:scale-95 disabled:text-muted disabled:hover:bg-surface';
	const tile = (on: boolean) => [
		'flex flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] p-3 text-center transition-[transform,background-color,border-color,box-shadow] duration-(--dur-state) ease-(--ease-spring) active:scale-[.97]',
		on
			? 'border-text bg-alphonso-50 shadow-[3px_3px_0_var(--print-ink)] -translate-y-0.5'
			: 'border-border bg-surface hover:border-text/40'
	];
	const qTitle = 'type-h3';
</script>

<form onsubmit={submit} class="flex flex-col gap-6" data-testid="trip-setup">
	<!-- progress: three postmarks joined by a dotted route -->
	<ol class="flex items-center gap-2" aria-label={m.wiz_step_of({ n: step + 1 })}>
		{#each STEPS as s, i (i)}
			<li class="flex flex-1 items-center gap-2">
				<button
					type="button"
					onclick={() => (step = i)}
					aria-current={step === i ? 'step' : undefined}
					class={[
						'flex size-9 shrink-0 items-center justify-center rounded-full border-[1.5px] type-label font-semibold transition-colors duration-(--dur-state)',
						i <= step ? 'border-text bg-kokum text-on-kokum' : 'border-border-strong text-text-2'
					]}>{i + 1}</button
				>
				<span
					class={[
						'type-small max-sm:sr-only',
						i === step ? 'font-semibold text-text' : 'text-text-2'
					]}>{s()}</span
				>
				{#if i < 2}<span class="h-0 flex-1 border-t-2 border-dotted border-border-strong/60"
					></span>{/if}
			</li>
		{/each}
	</ol>

	{#key step}
		<div class="step flex flex-col gap-6">
			{#if step === 0}
				<div class="flex flex-col gap-2">
					<label class="flex flex-col gap-1.5">
						<span class={qTitle}>{m.plan_start()}</span>
						<span class="type-small text-text-2">{m.plan_start_hint()}</span>
						<input
							list="setup-starts"
							bind:value={startQuery}
							oninput={() => (gps = null)}
							autocomplete="off"
							class="field h-13 px-4 type-body text-text"
						/>
					</label>
					<datalist id="setup-starts">
						{#each starts as s (s.label)}<option value={s.label}>{msg(`util_${s.type}`)}</option
							>{/each}
					</datalist>
					<div class="flex flex-wrap items-center gap-3">
						<Button type="button" variant="secondary" onclick={useGps}>
							{#snippet icon()}<LocateFixed size={20} aria-hidden="true" />{/snippet}
							{m.plan_use_location()}
						</Button>
						{#if gps}<span class="type-body-strong text-ok" role="status">{start?.label} ✓</span
							>{/if}
						{#if status === 'gps'}<span class="type-small" role="alert">{m.qr_gps_off()}</span>{/if}
					</div>
				</div>

				<div class="grid gap-6 sm:grid-cols-2">
					<div class="flex flex-col gap-2">
						<span class={qTitle} id="setup-days">{m.plan_days()}</span>
						<div class="flex items-center gap-3" role="group" aria-labelledby="setup-days">
							<button
								type="button"
								class={round}
								aria-label={m.plan_fewer_days()}
								disabled={days <= 1}
								onclick={() => days--}><Minus size={22} aria-hidden="true" /></button
							>
							<span class="min-w-24 text-center type-h2" aria-live="polite" data-testid="days"
								>{m.plan_n_days({ n: days })}</span
							>
							<button
								type="button"
								class={round}
								aria-label={m.plan_more_days()}
								disabled={days >= 7}
								onclick={() => days++}><Plus size={22} aria-hidden="true" /></button
							>
						</div>
					</div>
					<label class="flex flex-col gap-2">
						<span class={qTitle}>{m.plan_start_date()}</span>
						<input
							type="date"
							bind:value={startDate}
							min={tomorrow}
							required
							class="field h-12 px-4 type-body text-text"
						/>
					</label>
				</div>
			{:else if step === 1}
				<div class="flex flex-col gap-3">
					<span class={qTitle}>{m.plan_group()}</span>
					<div
						class="grid grid-cols-2 gap-2 sm:grid-cols-4"
						role="radiogroup"
						aria-label={m.plan_group()}
					>
						{#each GROUPS as g (g.value)}
							<button
								type="button"
								role="radio"
								aria-checked={group === g.value}
								class={[...tile(group === g.value), 'min-h-22']}
								onclick={() => (group = g.value)}
							>
								<g.icon size={26} aria-hidden="true" class="text-kokum" />
								<span class="type-body-strong">{msg(`group_${g.value}`)}</span>
							</button>
						{/each}
					</div>
					<div class="flex items-center justify-between gap-4">
						<span class="type-body" id="setup-people">{m.plan_people()}</span>
						<div class="flex items-center gap-3" role="group" aria-labelledby="setup-people">
							<button
								type="button"
								class={round}
								aria-label={`${m.plan_people()} −`}
								disabled={people <= 1}
								onclick={() => people--}><Minus size={22} aria-hidden="true" /></button
							>
							<span class="min-w-8 text-center type-h3 tabular-nums" aria-live="polite"
								>{people}</span
							>
							<button
								type="button"
								class={round}
								aria-label={`${m.plan_people()} +`}
								disabled={people >= 50}
								onclick={() => people++}><Plus size={22} aria-hidden="true" /></button
							>
						</div>
					</div>
				</div>

				<div class="flex flex-col gap-3">
					<div>
						<span class={qTitle}>{m.plan_interests()}</span>
						<p class="type-small text-text-2">{m.plan_interests_hint()}</p>
					</div>
					<div class="grid grid-cols-3 gap-2 sm:grid-cols-4">
						{#each CATS as c (c)}
							{@const on = interests.includes(c)}
							<button
								type="button"
								aria-pressed={on}
								class={[...tile(on), 'min-h-20']}
								onclick={() =>
									(interests = on ? interests.filter((x) => x !== c) : [...interests, c])}
							>
								<CategoryIcon category={c} size={22} tile />
								<span class="type-small font-semibold">{msg(`cat_${c}`)}</span>
							</button>
						{/each}
					</div>
				</div>

				<div class="flex flex-col gap-3">
					<span class={qTitle}>{m.plan_pace()}</span>
					<div class="grid grid-cols-3 gap-2" role="radiogroup" aria-label={m.plan_pace()}>
						{#each PACES as p (p.value)}
							<button
								type="button"
								role="radio"
								aria-checked={pace === p.value}
								class={[...tile(pace === p.value), 'min-h-20']}
								onclick={() => (pace = p.value)}
							>
								<p.icon size={24} aria-hidden="true" class="text-lagoon" />
								<span class="type-small font-semibold">{msg(`pace_${p.value}`)}</span>
							</button>
						{/each}
					</div>
				</div>
			{:else}
				<div class="flex flex-col gap-3">
					<span class={qTitle}>{m.plan_budget()}</span>
					<div class="grid grid-cols-2 gap-2" role="radiogroup" aria-label={m.plan_budget()}>
						{#each TIERS as t (t.budget)}
							{@const on = tier === t.budget}
							<button
								type="button"
								role="radio"
								aria-checked={on}
								class={[...tile(on), 'min-h-28 items-start text-left']}
								onclick={() => {
									if (t.budget == null) noBudget = true;
									else {
										noBudget = false;
										budget = t.budget;
									}
								}}
							>
								<t.icon size={24} aria-hidden="true" class="text-alphonso-ink" />
								<span class="type-body-strong">{t.label()}</span>
								<span class="type-small text-text-2"
									>{t.budget ? `~${formatINR(t.budget)} · ` : ''}{t.hint()}</span
								>
							</button>
						{/each}
					</div>
				</div>

				<details class="group rounded-xl border-[1.5px] border-border bg-surface p-4">
					<summary class="flex min-h-11 cursor-pointer items-center type-body-strong"
						>{m.wiz_more()}</summary
					>
					<div class="mt-4 flex flex-col gap-5">
						<div class="flex flex-col gap-2">
							<p class="type-body tabular-nums" aria-live="polite">
								{m.plan_budget()}:
								<strong>{noBudget ? m.plan_no_budget() : formatINR(budget)}</strong>
							</p>
							<input
								type="range"
								min="2000"
								max="100000"
								step="500"
								bind:value={budget}
								disabled={noBudget}
								aria-label={m.plan_budget()}
								class="h-11 w-full accent-(--kokum)"
							/>
						</div>
						<div class="flex flex-col gap-2">
							<span class="type-body">{m.plan_diet()}</span>
							<Segmented
								label={m.plan_diet()}
								bind:value={diet}
								options={[
									{ value: '', label: m.filter_any() },
									{ value: 'veg', label: m.diet_veg() },
									{ value: 'non_veg', label: m.diet_nonveg() },
									{ value: 'jain', label: m.diet_jain() }
								]}
							/>
						</div>
						<label class="flex min-h-16 items-center gap-4 rounded-lg bg-surface-2 p-4 type-body">
							<Sparkles size={24} aria-hidden="true" class="shrink-0 text-alphonso-ink" />
							<span class="flex-1">{m.plan_standout_hint()}</span>
							<input
								type="checkbox"
								role="switch"
								bind:checked={standout}
								class="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-border-strong transition-colors duration-200 before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-surface before:shadow-e1 before:transition-transform before:duration-200 checked:bg-kokum checked:before:translate-x-5 motion-reduce:before:transition-none"
							/>
						</label>
					</div>
				</details>
			{/if}
		</div>
	{/key}

	<div class="flex flex-col gap-2">
		{#if !start}<p class="type-small text-text-2">{m.plan_pick_start()}</p>{/if}
		{#if status === 'error'}<p class="type-body" role="alert">{m.send_failed()}</p>{/if}
		<div class="flex flex-wrap items-center gap-2">
			{#if step > 0}
				<button type="button" class={round} aria-label={m.back()} onclick={() => step--}
					><ChevronLeft size={22} aria-hidden="true" /></button
				>
			{/if}
			{#if step < 2}
				<Button
					type="button"
					variant="secondary"
					disabled={step === 0 && !start}
					onclick={() => step++}>{m.wiz_next()}</Button
				>
			{/if}
			<span class="flex-1"></span>
			<Button type="submit" loading={status === 'busy'} disabled={!start}
				>{#snippet icon()}<Sparkles size={20} aria-hidden="true" />{/snippet}{hasStops
					? m.plan_regenerate()
					: m.plan_generate()}</Button
			>
		</div>
	</div>
</form>

<style>
	@media (prefers-reduced-motion: no-preference) {
		.step {
			animation: step-in var(--dur-enter) var(--ease) both;
		}
	}
	@keyframes step-in {
		from {
			opacity: 0;
			transform: translateX(var(--move-md));
		}
	}
</style>
