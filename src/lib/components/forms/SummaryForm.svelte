<script lang="ts">
	import type { ProjectReport } from '$lib/report';
	import { summaryLabel } from '$lib/typst-generator';

	let { report = $bindable() }: { report: ProjectReport } = $props();
	const uid = $props.id();
	let label = $derived(summaryLabel(report.reportKind));
</script>

<div class="editor-form">
	<div class="editor-heading">
		<h2>{label}</h2>
	</div>
	<p class="editor-description">
		Give a busy reader the whole picture first: the purpose, the outcome, and the recommended next step.
	</p>
	<div class="editor-card">
		<label for={`${uid}-summary`}>{label}</label>
		<textarea id={`${uid}-summary`} bind:value={report.executiveSummary} rows="10" maxlength="3000"></textarea>
		<p class="text-xs text-gray-500">{report.executiveSummary.length} / 3000 characters</p>
	</div>
</div>
