<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		step,
		title,
		description,
		action,
		children,
	}: {
		step: string;
		title: string;
		description: string;
		action?: Snippet;
		children: Snippet;
	} = $props();
</script>

<section class="mb-6 border-b border-gray-200 pb-6 last:mb-0 last:border-b-0 last:pb-0">
	<div class="mb-4 flex items-start justify-between gap-4">
		<div class="flex items-start gap-3">
			<span
				class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700"
				aria-hidden="true">{step}</span
			>
			<div>
				<h2 class="text-lg font-semibold text-gray-900">{title}</h2>
				<p class="text-sm text-gray-500">{description}</p>
			</div>
		</div>
		{#if action}
			{@render action()}
		{/if}
	</div>
	{@render children()}
</section>
