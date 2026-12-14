<script lang="ts">
	import { DEFAULT_ACCENT, type ProjectReport, type ReportStyle } from '$lib/report';

	let { report = $bindable() }: { report: ProjectReport } = $props();
	const uid = $props.id();

	const styles: { id: ReportStyle; label: string; description: string }[] = [
		{ id: 'editorial', label: 'Editorial', description: 'Headings in your accent color, with a header rule' },
		{ id: 'classic', label: 'Classic', description: 'New Computer Modern with small-caps headings' },
		{ id: 'minimal', label: 'Minimal', description: 'Plain black headings and no header rule' },
	];
</script>

<div class="editor-form">
	<div class="editor-heading">
		<h2>Style</h2>
	</div>
	<fieldset class="editor-card">
		<legend class="sr-only">Document style</legend>
		<p class="editor-subheading" aria-hidden="true">Document style</p>
		<div class="flex flex-col gap-2">
			{#each styles as style (style.id)}
				<label
					class="flex cursor-pointer items-start gap-3 rounded-lg border bg-white p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-blue-500 {report.style ===
					style.id
						? 'border-blue-300 bg-blue-50'
						: 'border-gray-200 hover:bg-gray-100'}"
				>
					<input
						type="radio"
						name={`${uid}-style`}
						value={style.id}
						bind:group={report.style}
						class="mt-0.5 accent-blue-600"
					/>
					<span>
						<span class="block text-sm font-medium text-gray-800">{style.label}</span>
						<span class="block text-xs text-gray-500">{style.description}</span>
					</span>
				</label>
			{/each}
		</div>
	</fieldset>

	<section class="editor-card" aria-labelledby={`${uid}-colors`}>
		<div class="flex items-center justify-between gap-3">
			<h3 id={`${uid}-colors`} class="editor-subheading">Accent color</h3>
			{#if report.accentColor.toLowerCase() !== DEFAULT_ACCENT.toLowerCase()}
				<button type="button" class="editor-action" onclick={() => (report.accentColor = DEFAULT_ACCENT)}>
					Use default color
				</button>
			{/if}
		</div>
		<div class="flex items-center gap-3">
			<label for={`${uid}-accent-picker`} class="flex-1 text-sm text-gray-700">Headings, rules, and the cover</label>
			<input
				id={`${uid}-accent-picker`}
				aria-label="Accent color picker"
				type="color"
				value={'#' + report.accentColor}
				oninput={(e) => (report.accentColor = e.currentTarget.value.slice(1))}
				class="h-8 w-8 cursor-pointer rounded-md border border-gray-300 bg-white p-0.5"
			/>
			<input
				aria-label="Accent color hex value"
				value={report.accentColor}
				oninput={(e) => {
					const v = e.currentTarget.value.replace('#', '');
					if (/^[0-9a-fA-F]{6}$/.test(v)) report.accentColor = v;
				}}
				maxlength={7}
				class="w-24! font-mono text-xs"
				placeholder="rrggbb"
			/>
		</div>
	</section>
</div>
