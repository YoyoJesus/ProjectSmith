<script lang="ts">
	import { ColorField } from 'smithui';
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
				<label class="editor-choice">
					<input type="radio" name={`${uid}-style`} value={style.id} bind:group={report.style} class="mt-0.5" />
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
		<ColorField
			label="Headings, rules, and the cover"
			bind:value={() => '#' + report.accentColor, (value) => (report.accentColor = value.slice(1))}
		/>
	</section>
</div>
