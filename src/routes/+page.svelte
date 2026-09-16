<script lang="ts">
	import { onMount } from 'svelte';
	import { compileToPdf, compileToSvg, downloadPdf } from '$lib/pdf-compiler';
	import {
		cloneReport,
		createReport,
		makeSections,
		type ProjectReport,
		type ReportKind
	} from '$lib/report';
	import { generateTypst } from '$lib/typst-generator';

	const storageKey = 'projectsmith-report-v1';
	const reportKinds: Array<{ value: ReportKind; label: string; detail: string }> = [
		{ value: 'final', label: 'Final', detail: 'Outcomes and lessons' },
		{ value: 'progress', label: 'Progress', detail: 'Status and next steps' },
		{ value: 'student', label: 'Student', detail: 'Academic structure' }
	];

	let report = $state<ProjectReport>(createReport());
	let previewSvg = $state('');
	let previewStatus = $state<'loading' | 'ready' | 'error'>('loading');
	let previewError = $state('');
	let downloading = $state(false);
	let hydrated = $state(false);
	let previewTimer: ReturnType<typeof setTimeout> | undefined;
	let compileVersion = 0;

	const completedFields = $derived(
		[
			report.projectName,
			report.author,
			report.executiveSummary,
			...report.sections.map((s) => s.content)
		].filter((value) => value.trim().length > 20).length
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
				content: 'Add the details for this section.'
			}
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
		try {
			const pdf = await compileToPdf(generateTypst(report));
			downloadPdf(pdf, filename());
		} catch (error) {
			previewStatus = 'error';
			previewError = error instanceof Error ? error.message : 'Unable to export the PDF.';
		} finally {
			downloading = false;
		}
	}
</script>

<svelte:head>
	<title>ProjectSmith — Professional project reports</title>
	<meta
		name="description"
		content="Turn project details into a polished, professionally typeset PDF report."
	/>
</svelte:head>

<div class="app-shell">
	<header class="topbar">
		<a class="brand" href="/" aria-label="ProjectSmith home">
			<span class="brand-mark" aria-hidden="true">
				<svg viewBox="0 0 32 32"
					><path d="M8 4.5h11l5 5V27.5H8z" /><path d="M19 4.5v6h5M12 16h8M12 20h8" /></svg
				>
			</span>
			<span>Project<span>Smith</span></span>
		</a>
		<div class="topbar-actions">
			<span class="privacy-note"><span class="status-dot"></span> Saved in this browser</span>
			<button class="button ghost" onclick={startFresh}>New report</button>
			<button
				class="button primary"
				onclick={exportPdf}
				disabled={downloading || previewStatus === 'error'}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"
					><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 19h14" /></svg
				>
				{downloading ? 'Preparing…' : 'Export PDF'}
			</button>
		</div>
	</header>

	<main class="workspace">
		<section class="editor" aria-label="Report editor">
			<div class="editor-heading">
				<div>
					<p class="eyebrow">Report builder</p>
					<h1>Tell the story of the work.</h1>
					<p>Fill in what matters. ProjectSmith handles the document.</p>
				</div>
				<div class="completion" aria-label={`${progress}% complete`}>
					<strong>{progress}%</strong>
					<span><i style={`width: ${progress}%`}></i></span>
				</div>
			</div>

			<div class="panel">
				<div class="panel-title">
					<span>01</span>
					<div>
						<h2>Report type</h2>
						<p>Start with the structure that fits your project.</p>
					</div>
				</div>
				<div class="kind-grid">
					{#each reportKinds as kind}
						<button
							class:active={report.reportKind === kind.value}
							onclick={() => chooseKind(kind.value)}
						>
							<strong>{kind.label}</strong><span>{kind.detail}</span>
						</button>
					{/each}
				</div>
			</div>

			<div class="panel">
				<div class="panel-title">
					<span>02</span>
					<div>
						<h2>Cover details</h2>
						<p>The essentials shown on the opening page.</p>
					</div>
				</div>
				<div class="form-grid">
					<label class="wide">Report title<input bind:value={report.title} maxlength="100" /></label
					>
					<label class="wide"
						>Project name<input bind:value={report.projectName} maxlength="120" /></label
					>
					<label class="wide">Subtitle<input bind:value={report.subtitle} maxlength="180" /></label>
					<label>Prepared by<input bind:value={report.author} maxlength="100" /></label>
					<label>Organization<input bind:value={report.organization} maxlength="120" /></label>
					<label>Date<input type="date" bind:value={report.date} /></label>
					<label>Status<input bind:value={report.status} maxlength="50" /></label>
				</div>
			</div>

			<div class="panel">
				<div class="panel-title">
					<span>03</span>
					<div>
						<h2>Executive summary</h2>
						<p>Give a busy reader the complete picture first.</p>
					</div>
				</div>
				<label
					><span class="sr-only">Executive summary</span><textarea
						bind:value={report.executiveSummary}
						rows="6"
						maxlength="3000"
					></textarea></label
				>
				<p class="field-hint">
					A strong summary covers the purpose, outcome, and recommended next step.
				</p>
			</div>

			<div class="panel">
				<div class="panel-title sections-title">
					<span>04</span>
					<div>
						<h2>Report sections</h2>
						<p>Use a blank line for a new paragraph and “-” for bullets.</p>
					</div>
					<button class="text-button" onclick={addSection}>+ Add section</button>
				</div>
				<div class="section-list">
					{#each report.sections as section, index (section.id)}
						<article class="section-card">
							<div class="section-toolbar">
								<span>{String(index + 1).padStart(2, '0')}</span>
								<div>
									<button
										aria-label="Move section up"
										disabled={index === 0}
										onclick={() => moveSection(index, -1)}>↑</button
									>
									<button
										aria-label="Move section down"
										disabled={index === report.sections.length - 1}
										onclick={() => moveSection(index, 1)}>↓</button
									>
									<button
										class="remove"
										aria-label="Remove section"
										disabled={report.sections.length === 1}
										onclick={() => removeSection(index)}>×</button
									>
								</div>
							</div>
							<label>Section title<input bind:value={section.title} maxlength="120" /></label>
							<label
								>Content<textarea bind:value={section.content} rows="7" maxlength="8000"
								></textarea></label
							>
						</article>
					{/each}
				</div>
			</div>

			<div class="panel">
				<div class="panel-title">
					<span>05</span>
					<div>
						<h2>Document style</h2>
						<p>Keep it restrained, readable, and yours.</p>
					</div>
				</div>
				<div class="style-row">
					<label
						>Style<select bind:value={report.style}
							><option value="editorial">Editorial</option><option value="classic">Classic</option
							><option value="minimal">Minimal</option></select
						></label
					>
					<label
						>Accent color<span class="color-control"
							><input
								type="color"
								value={`#${report.accentColor}`}
								oninput={(event) => (report.accentColor = event.currentTarget.value.slice(1))}
							/><input
								bind:value={report.accentColor}
								pattern="[0-9a-fA-F]{6}"
								maxlength="6"
							/></span
						></label
					>
				</div>
			</div>
		</section>

		<aside class="preview-column" aria-label="Document preview">
			<div class="preview-heading">
				<div>
					<p class="eyebrow">Live preview</p>
					<h2>Your report</h2>
				</div>
				<span class:working={previewStatus === 'loading'}
					>{previewStatus === 'loading'
						? 'Updating'
						: previewStatus === 'error'
							? 'Needs attention'
							: 'Ready'}</span
				>
			</div>
			<div class="preview-frame">
				{#if previewSvg}
					<div class:dimmed={previewStatus === 'loading'} class="document-preview">
						{@html previewSvg}
					</div>
				{:else if previewStatus === 'loading'}
					<div class="preview-placeholder">
						<span></span>
						<p>Typesetting your report…</p>
					</div>
				{/if}
				{#if previewStatus === 'error'}
					<div class="preview-error" role="alert">
						<strong>Preview unavailable</strong>
						<p>{previewError}</p>
					</div>
				{/if}
			</div>
			<p class="preview-footnote">
				Your draft stays on this device. PDF generation happens in your browser.
			</p>
		</aside>
	</main>

	<footer>
		<span>ProjectSmith</span>
		<p>A Toolsmith document tool · project.toolsmith.online</p>
	</footer>
</div>
