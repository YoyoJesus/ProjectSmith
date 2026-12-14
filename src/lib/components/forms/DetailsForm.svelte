<script lang="ts">
	import type { ProjectReport, ReportKind } from '$lib/report';

	let { report = $bindable(), onKindChange }: { report: ProjectReport; onKindChange: (kind: ReportKind) => void } =
		$props();
	const uid = $props.id();
	let kindGroup = $state<HTMLFieldSetElement>();

	// A cancelled switch leaves the state alone, so the radios are re-synced to it.
	function chooseKind(kind: ReportKind) {
		onKindChange(kind);
		for (const input of kindGroup?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? []) {
			input.checked = input.value === report.reportKind;
		}
	}

	const kinds: { id: ReportKind; label: string; description: string }[] = [
		{ id: 'final', label: 'Final report', description: 'Outcomes, results, and lessons learned' },
		{ id: 'progress', label: 'Progress report', description: 'Status, risks, and next steps' },
		{ id: 'student', label: 'Student report', description: 'Abstract, methodology, and discussion' },
	];
</script>

<div class="editor-form">
	<div class="editor-heading">
		<h2>Report details</h2>
	</div>

	<fieldset bind:this={kindGroup} class="editor-card">
		<legend class="sr-only">Report type</legend>
		<p class="editor-subheading" aria-hidden="true">Report type</p>
		<div class="flex flex-col gap-2">
			{#each kinds as kind (kind.id)}
				<label
					class="flex cursor-pointer items-start gap-3 rounded-lg border bg-white p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-blue-500 {report.reportKind ===
					kind.id
						? 'border-blue-300 bg-blue-50'
						: 'border-gray-200 hover:bg-gray-100'}"
				>
					<input
						type="radio"
						name={`${uid}-kind`}
						value={kind.id}
						checked={report.reportKind === kind.id}
						onchange={() => chooseKind(kind.id)}
						class="mt-0.5 accent-blue-600"
					/>
					<span>
						<span class="block text-sm font-medium text-gray-800">{kind.label}</span>
						<span class="block text-xs text-gray-500">{kind.description}</span>
					</span>
				</label>
			{/each}
		</div>
	</fieldset>

	<section class="editor-card" aria-labelledby={`${uid}-cover`}>
		<h3 id={`${uid}-cover`} class="editor-subheading">Cover page</h3>
		<div class="editor-grid">
			<div class="editor-span">
				<label for={`${uid}-title`}>Report title</label>
				<input id={`${uid}-title`} bind:value={report.title} maxlength="100" />
			</div>
			<div class="editor-span">
				<label for={`${uid}-project`}>Project name</label>
				<input id={`${uid}-project`} bind:value={report.projectName} maxlength="120" />
			</div>
			<div class="editor-span">
				<label for={`${uid}-subtitle`}>Subtitle</label>
				<input id={`${uid}-subtitle`} bind:value={report.subtitle} maxlength="180" />
			</div>
			<div>
				<label for={`${uid}-author`}>Prepared by</label>
				<input id={`${uid}-author`} bind:value={report.author} maxlength="100" />
			</div>
			<div>
				<label for={`${uid}-org`}>Organization</label>
				<input id={`${uid}-org`} bind:value={report.organization} maxlength="120" />
			</div>
			<div>
				<label for={`${uid}-date`}>Date</label>
				<input id={`${uid}-date`} type="date" bind:value={report.date} />
			</div>
			<div>
				<label for={`${uid}-status`}>Status</label>
				<input id={`${uid}-status`} bind:value={report.status} maxlength="50" />
			</div>
		</div>
	</section>
</div>
