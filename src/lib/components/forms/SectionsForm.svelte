<script lang="ts">
	import { tick } from 'svelte';
	import { MAX_SECTIONS, removeReportSection, type ProjectReport } from '$lib/report';
	import MoveControls from '../MoveControls.svelte';

	let { report = $bindable() }: { report: ProjectReport } = $props();
	const uid = $props.id();

	async function addSection() {
		if (report.sections.length >= MAX_SECTIONS) return;
		const id = crypto.randomUUID();
		report.sections.push({ id, title: 'New section', content: '' });
		await tick();
		document.getElementById(`${uid}-title-${id}`)?.focus();
	}

	async function removeSection(index: number) {
		const neighbor = removeReportSection(report.sections, index);
		if (!neighbor) return;
		await tick();
		document.getElementById(`${uid}-title-${neighbor.id}`)?.focus();
	}

	function moveSection(index: number, direction: -1 | 1) {
		const destination = index + direction;
		if (destination < 0 || destination >= report.sections.length) return;
		const [section] = report.sections.splice(index, 1);
		report.sections.splice(destination, 0, section);
	}
</script>

<div class="editor-form">
	<div class="editor-heading">
		<h2>Sections</h2>
		<button class="primary editor-add" onclick={addSection} disabled={report.sections.length >= MAX_SECTIONS}>
			+ Add section
		</button>
	</div>
	<p class="editor-description">
		Leave a blank line between paragraphs. Start a line with <code>-</code> to make a bullet.
	</p>
	{#each report.sections as section, index (section.id)}
		<section class="editor-card" aria-label={`Section ${index + 1}: ${section.title || 'Untitled'}`}>
			<div class="flex flex-wrap items-center justify-between gap-2">
				<span class="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-gray-500 ring-1 ring-gray-200"
					>#{index + 1}</span
				>
				<div class="flex items-center gap-2">
					<MoveControls
						{index}
						count={report.sections.length}
						label={`section ${index + 1}`}
						onMove={(direction) => moveSection(index, direction)}
					/>
					<button
						type="button"
						class="editor-action-danger"
						aria-label={`Remove section ${index + 1}`}
						disabled={report.sections.length === 1}
						onclick={() => removeSection(index)}>Remove</button
					>
				</div>
			</div>
			<div>
				<label for={`${uid}-title-${section.id}`}>Title</label>
				<input id={`${uid}-title-${section.id}`} bind:value={section.title} maxlength="120" />
			</div>
			<div>
				<label for={`${uid}-content-${section.id}`}>Content</label>
				<textarea id={`${uid}-content-${section.id}`} bind:value={section.content} rows="7" maxlength="8000"></textarea>
			</div>
		</section>
	{/each}
	{#if report.sections.length >= MAX_SECTIONS}
		<p class="text-xs text-gray-500">Reports can have up to {MAX_SECTIONS} sections.</p>
	{/if}
</div>
