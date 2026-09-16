<script lang="ts">
	let {
		progress,
		isExporting,
		exportError,
		onNew,
		onExport,
	}: {
		progress: number;
		isExporting: boolean;
		exportError: string | null;
		onNew: () => void;
		onExport: () => void;
	} = $props();
</script>

<header class="bg-white shadow-sm">
	<div class="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div class="flex items-baseline gap-3">
				<h1 class="text-2xl font-bold text-gray-900">ProjectSmith</h1>
				<span class="text-sm text-gray-500">Saved in this browser</span>
			</div>
			<div class="flex items-center gap-3">
				<div class="flex items-center gap-2" title="How much of the report you have filled in">
					<span class="text-sm font-medium text-gray-600">{progress}% complete</span>
					<span class="block h-1.5 w-24 overflow-hidden rounded-full bg-gray-200">
						<span class="block h-full bg-blue-600 transition-all" style={`width: ${progress}%`}></span>
					</span>
				</div>
				<button class="secondary" onclick={onNew} title="Replace the current draft with a blank report">
					New report
				</button>
				<button class="primary" onclick={onExport} disabled={isExporting}>
					{isExporting ? 'Generating...' : 'Download PDF'}
				</button>
			</div>
		</div>
		{#if exportError}
			<div class="mt-2 text-sm text-red-600">{exportError}</div>
		{/if}
	</div>
</header>
