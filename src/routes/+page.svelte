<script lang="ts">
	import { onMount } from 'svelte';
	import { compileToPdf, compileToSvg, downloadPdf } from '$lib/pdf-compiler';
	import { cloneReport, createReport, makeSections, type ProjectReport, type ReportKind } from '$lib/report';
	import { generateTypst } from '$lib/typst-generator';
	import AppHeader from '$lib/components/AppHeader.svelte';
	import AppFooter from '$lib/components/AppFooter.svelte';
	import FormSection from '$lib/components/FormSection.svelte';
	import PreviewPanel from '$lib/components/PreviewPanel.svelte';

	const storageKey = 'projectsmith-report-v1';
	const reportKinds: Array<{ value: ReportKind; label: string; detail: string }> = [
		{ value: 'final', label: 'Final', detail: 'Outcomes and lessons' },
		{ value: 'progress', label: 'Progress', detail: 'Status and next steps' },
		{ value: 'student', label: 'Student', detail: 'Academic structure' },
	];

	let report = $state<ProjectReport>(createReport());
	let previewSvg = $state('');
	let previewStatus = $state<'loading' | 'ready' | 'error'>('loading');
	let previewError = $state('');
	let downloading = $state(false);
	let exportError = $state<string | null>(null);
	let hydrated = $state(false);
	let previewTimer: ReturnType<typeof setTimeout> | undefined;
	let compileVersion = 0;

	const completedFields = $derived(
		[report.projectName, report.author, report.executiveSummary, ...report.sections.map((s) => s.content)].filter(
			(value) => value.trim().length > 20,
		).length,
	);
	const totalFields = $derived(3 + report.sections.length);
	const progress = $derived(Math.round((completedFields / totalFields) * 100));

	onMount(() => {
		const saved = localStorage.getItem(storageKey);
		if (saved) {
			try {
				const parsed = JSON.parse(saved) as ProjectReport;
				if (parsed && Array.isArray(parsed.sections)) report = cloneReport(parsed);
			} catch {
				localStorage.removeItem(storageKey);
			}
		}
		hydrated = true;
	});

	$effect(() => {
		const snapshot = JSON.stringify(report);
		if (!hydrated) return;

		localStorage.setItem(storageKey, snapshot);
		clearTimeout(previewTimer);
		const version = ++compileVersion;
		previewStatus = 'loading';
		previewTimer = setTimeout(async () => {
			try {
				const source = generateTypst(JSON.parse(snapshot) as ProjectReport);
				const svg = await compileToSvg(source);
				if (version === compileVersion) {
					previewSvg = svg;
					previewStatus = 'ready';
					previewError = '';
				}
			} catch (error) {
				if (version === compileVersion) {
					previewStatus = 'error';
					previewError = error instanceof Error ? error.message : 'Unable to render this report.';
				}
			}
		}, 450);

		return () => clearTimeout(previewTimer);
	});

	function chooseKind(kind: ReportKind) {
		if (kind === report.reportKind) return;
		if (!window.confirm('Change report type and replace the current sections?')) return;
		report.reportKind = kind;
		report.title = kind === 'progress' ? 'Project Progress Report' : 'Project Report';
		report.status = kind === 'progress' ? 'In progress' : 'Final';
		report.sections = makeSections(kind);
	}

	function addSection() {
		report.sections = [
			...report.sections,
			{
				id: crypto.randomUUID(),
				title: 'New section',
				content: 'Add the details for this section.',
			},
		];
	}

	function removeSection(index: number) {
		if (report.sections.length === 1) return;
		report.sections = report.sections.filter((_, current) => current !== index);
	}

	function moveSection(index: number, direction: -1 | 1) {
		const destination = index + direction;
		if (destination < 0 || destination >= report.sections.length) return;
		const sections = [...report.sections];
		[sections[index], sections[destination]] = [sections[destination], sections[index]];
		report.sections = sections;
	}

	function startFresh() {
		if (!window.confirm('Start a new report? Your current draft will be replaced.')) return;
		report = createReport(report.reportKind);
	}

	function filename() {
		const base = report.projectName || 'project-report';
		return `${
			base
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, '-')
				.replace(/^-|-$/g, '') || 'project-report'
		}.pdf`;
	}

	async function exportPdf() {
		downloading = true;
		exportError = null;
		try {
			const pdf = await compileToPdf(generateTypst(report));
			downloadPdf(pdf, filename());
		} catch (error) {
			exportError = error instanceof Error ? error.message : 'Unable to export the PDF.';
		} finally {
			downloading = false;
		}
	}
</script>

<!--
	Locked to the viewport from lg up so the page itself never scrolls: main takes
	the leftover space and the two panels scroll inside it, which means header and
	footer heights no longer have to be guessed at. Below lg the panels stack, so
	the page scrolls normally there.
-->
<div class="flex min-h-screen flex-col bg-gray-100 lg:h-screen lg:overflow-hidden">
	<AppHeader {progress} isExporting={downloading} {exportError} onNew={startFresh} onExport={exportPdf} />

	<main class="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:min-h-0 lg:flex-1 lg:px-8">
		<div class="grid grid-cols-1 gap-6 lg:h-full lg:min-h-0 lg:grid-cols-2">
			<!-- Form Panel -->
			<div class="max-h-[calc(100vh-10rem)] overflow-auto rounded-lg bg-white p-6 shadow lg:h-full lg:max-h-none">
				<FormSection step="01" title="Report type" description="Start with the structure that fits your project.">
					<div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
						{#each reportKinds as kind}
							<button
								class="rounded-md border px-3 py-3 text-left transition-colors {report.reportKind === kind.value
									? 'border-blue-600 bg-blue-50 ring-1 ring-blue-500'
									: 'border-gray-300 bg-white hover:bg-gray-50'}"
								onclick={() => chooseKind(kind.value)}
							>
								<span class="block text-sm font-semibold text-gray-900">{kind.label}</span>
								<span class="block text-xs text-gray-500">{kind.detail}</span>
							</button>
						{/each}
					</div>
				</FormSection>

				<FormSection step="02" title="Cover details" description="The essentials shown on the opening page.">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<label class="sm:col-span-2">Report title<input bind:value={report.title} maxlength="100" /></label>
						<label class="sm:col-span-2">Project name<input bind:value={report.projectName} maxlength="120" /></label>
						<label class="sm:col-span-2">Subtitle<input bind:value={report.subtitle} maxlength="180" /></label>
						<label>Prepared by<input bind:value={report.author} maxlength="100" /></label>
						<label>Organization<input bind:value={report.organization} maxlength="120" /></label>
						<label>Date<input type="date" bind:value={report.date} /></label>
						<label>Status<input bind:value={report.status} maxlength="50" /></label>
					</div>
				</FormSection>

				<FormSection step="03" title="Executive summary" description="Give a busy reader the complete picture first.">
					<label>
						<span class="sr-only">Executive summary</span>
						<textarea bind:value={report.executiveSummary} rows="6" maxlength="3000"></textarea>
					</label>
					<p class="mt-2 text-xs text-gray-500">
						A strong summary covers the purpose, outcome, and recommended next step.
					</p>
				</FormSection>

				<FormSection
					step="04"
					title="Report sections"
					description={'Use a blank line for a new paragraph and "-" for bullets.'}
				>
					{#snippet action()}
						<button class="secondary text-sm" onclick={addSection}>Add section</button>
					{/snippet}
					<div class="space-y-3">
						{#each report.sections as section, index (section.id)}
							<article class="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
								<div class="flex items-start justify-between">
									<span class="text-sm font-medium text-gray-500">#{index + 1}</span>
									<div class="flex gap-1">
										<button
											class="secondary px-2 py-1 text-sm"
											aria-label="Move section up"
											disabled={index === 0}
											onclick={() => moveSection(index, -1)}>Up</button
										>
										<button
											class="secondary px-2 py-1 text-sm"
											aria-label="Move section down"
											disabled={index === report.sections.length - 1}
											onclick={() => moveSection(index, 1)}>Down</button
										>
										<button
											class="danger px-2 py-1 text-sm"
											aria-label="Remove section"
											disabled={report.sections.length === 1}
											onclick={() => removeSection(index)}>Remove</button
										>
									</div>
								</div>
								<label>Section title<input bind:value={section.title} maxlength="120" /></label>
								<label>Content<textarea bind:value={section.content} rows="7" maxlength="8000"></textarea></label>
							</article>
						{/each}
					</div>
				</FormSection>

				<FormSection step="05" title="Document style" description="Keep it restrained, readable, and yours.">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<label>
							Style
							<select bind:value={report.style}>
								<option value="editorial">Editorial</option>
								<option value="classic">Classic</option>
								<option value="minimal">Minimal</option>
							</select>
						</label>
						<label>
							Accent color
							<span class="flex items-center gap-2">
								<input
									type="color"
									class="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-gray-300 p-1"
									value={`#${report.accentColor}`}
									oninput={(event) => (report.accentColor = event.currentTarget.value.slice(1))}
								/>
								<input bind:value={report.accentColor} pattern="[0-9a-fA-F]{'{6}'}" maxlength="6" />
							</span>
						</label>
					</div>
				</FormSection>
			</div>

			<!-- Preview Panel -->
			<PreviewPanel {previewSvg} {previewStatus} {previewError} />
		</div>
	</main>

	<AppFooter />
</div>
