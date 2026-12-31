<script lang="ts">
	import { onMount } from 'svelte';
	import {
		AppHeader,
		AppFooter,
		ConfirmDialog,
		MobileWarning,
		PreviewPanel,
		SegmentedControl,
		StarToast,
		TabBar,
		TwoPanelShell,
		createFooterStore,
		hasSeenStarPrompt,
		markStarPromptSeen,
		removeOwnedStorageKeys,
	} from 'smithui';
	import PageMetadata from '$lib/components/PageMetadata.svelte';
	import ReportGuide from '$lib/components/ReportGuide.svelte';
	import DetailsForm from '$lib/components/forms/DetailsForm.svelte';
	import SectionsForm from '$lib/components/forms/SectionsForm.svelte';
	import StyleForm from '$lib/components/forms/StyleForm.svelte';
	import SummaryForm from '$lib/components/forms/SummaryForm.svelte';
	import { compileToPdf, compileToPreview, downloadPdf, initCompiler, type CompiledPreview } from '$lib/pdf-compiler';
	import { createPreviewScheduler } from '$lib/preview-scheduler';
	import { downloadBlob } from '$lib/browser-download';
	import { reportFilename } from '$lib/report-filename';
	import { loadReport, saveReport } from '$lib/report-store';
	import { FOOTER_STORAGE_KEY, OWNED_LOCAL_STORAGE_KEYS, STAR_PROMPT_STORAGE_KEY } from '$lib/storage-keys';
	import { createReport, makeSections, sectionsAreTemplate, type ProjectReport, type ReportKind } from '$lib/report';
	import { generateTypst, summaryLabel } from '$lib/typst-generator';

	const title = 'Project Report Generator, Free PDF | ProjectSmith';
	const description =
		'Create a final, progress, or student project report with a live preview. Download a free PDF or Typst source. Your draft stays in your browser.';
	const url = 'https://project.toolsmith.online/';
	const application = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: 'ProjectSmith',
		url,
		description,
		applicationCategory: 'BusinessApplication',
		operatingSystem: 'Any',
		browserRequirements: 'Requires JavaScript and WebAssembly',
		isAccessibleForFree: true,
		offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
	};

	const repoUrl = 'https://github.com/YoyoJesus/ProjectSmith';
	const footerStore = createFooterStore(FOOTER_STORAGE_KEY);
	const viewOptions = [
		{ id: 'preview', label: 'Preview' },
		{ id: 'code', label: 'Code' },
	] as const;

	let menuButton = $state<HTMLButtonElement>();
	let report = $state<ProjectReport>(createReport());
	let activeTab = $state('details');
	let view = $state<'preview' | 'code'>('preview');
	let isCompiling = $state(false);
	let compileError = $state<string | null>(null);
	let preview = $state<CompiledPreview | null>(null);
	let isPreviewLoading = $state(true);
	let clearDataOpen = $state(false);
	let draftSaveFailed = $state(false);
	let starToastOpen = $state(false);
	let starPromptSeen = true;
	let loaded = false;
	// The prerendered form ignores input until the saved draft has replaced it, so no typing is lost.
	let ready = $state(false);

	let typstCode = $derived(generateTypst(report));
	let tabs = $derived([
		{ id: 'details', label: 'Details' },
		{ id: 'summary', label: summaryLabel(report.reportKind) },
		{ id: 'sections', label: 'Sections' },
		{ id: 'style', label: 'Style', group: 'appearance' as const },
	]);

	const previewScheduler = createPreviewScheduler(compileToPreview, {
		onInvalidate: () => (isPreviewLoading = true),
		onResult: (compiled) => {
			preview = compiled;
			compileError = null;
		},
		onError: (error) => {
			console.error('Preview failed:', error);
			compileError = 'The preview could not be built. Try again, or reload the page.';
		},
		onSettled: () => (isPreviewLoading = false),
	});

	$effect(() => {
		previewScheduler.schedule(typstCode);
	});

	onMount(() => {
		footerStore.loadFromStorage();
		report = loadReport(window.localStorage);
		starPromptSeen = hasSeenStarPrompt(window.localStorage, STAR_PROMPT_STORAGE_KEY);
		loaded = true;
		ready = true;
		initCompiler().catch((error) => {
			console.error(error);
			compileError = 'The Typst compiler could not load. Check your connection and reload the page.';
		});
		return () => previewScheduler.dispose();
	});

	$effect(() => {
		const snapshot = $state.snapshot(report);
		if (loaded) draftSaveFailed = !saveReport(window.localStorage, snapshot);
	});

	function changeKind(kind: ReportKind) {
		if (kind === report.reportKind) return;
		const edited = !sectionsAreTemplate(report.sections, report.reportKind);
		if (edited && !window.confirm('Switch report type? Your current sections will be replaced.')) return;
		const previous = createReport(report.reportKind);
		const next = createReport(kind);
		// Keep a title or status the person typed; only swap the defaults.
		if (report.title === previous.title) report.title = next.title;
		if (report.status === previous.status) report.status = next.status;
		report.reportKind = kind;
		report.sections = makeSections(kind);
	}

	function showStarPrompt() {
		if (starPromptSeen) return;
		starPromptSeen = true;
		markStarPromptSeen(window.localStorage, STAR_PROMPT_STORAGE_KEY);
		starToastOpen = true;
	}

	async function downloadPdfFile() {
		isCompiling = true;
		compileError = null;
		try {
			const filename = reportFilename(report.projectName, 'pdf');
			downloadPdf(await compileToPdf(typstCode), filename);
			showStarPrompt();
		} catch (error) {
			console.error('PDF compilation failed:', error);
			compileError = 'The PDF could not be built. Try again, or reload the page.';
		} finally {
			isCompiling = false;
		}
	}

	function downloadTypstFile() {
		const source = new Blob([typstCode], { type: 'text/plain;charset=utf-8' });
		downloadBlob(source, reportFilename(report.projectName, 'typ'));
	}

	function toggleFooter() {
		footerStore.toggle();
		footerStore.saveToStorage();
	}

	function hideFooter() {
		toggleFooter();
		menuButton?.focus();
	}

	function clearBrowserData(): string | null {
		let failed: string[] = [...OWNED_LOCAL_STORAGE_KEYS];
		try {
			failed = removeOwnedStorageKeys(window.localStorage, OWNED_LOCAL_STORAGE_KEYS).failed;
		} catch {
			/* Storage access can be blocked by the browser. */
		}
		loaded = false;
		report = createReport();
		activeTab = 'details';
		footerStore.reset();
		view = 'preview';
		compileError = null;
		starToastOpen = false;
		starPromptSeen = false;
		draftSaveFailed = false;
		// Saving resumes with the next edit, not with the reset itself.
		queueMicrotask(() => (loaded = true));
		if (failed.length) {
			return 'The page was reset, but browser storage could not confirm removal of all saved data. Check your browser storage settings and try again.';
		}
		return null;
	}
</script>

<PageMetadata {title} {description} {url} />

<svelte:head>
	{@html `<script type="application/ld+json">${JSON.stringify(application).replaceAll('<', '\\u003c')}</script>`}
</svelte:head>

<MobileWarning />

{#snippet header()}
	<AppHeader
		brand="ProjectSmith"
		title="Free project report generator"
		inert={!ready}
		bind:menuButton
		primary={{
			label: isCompiling ? 'Generating...' : 'Download PDF',
			onSelect: downloadPdfFile,
			disabled: isCompiling,
		}}
		menu={[
			{
				label: 'Other formats',
				items: [{ label: 'Download Typst', hint: 'Typst source for this report', onSelect: downloadTypstFile }],
			},
			{
				label: 'View',
				items: [
					{
						label: $footerStore ? 'Show footer' : 'Hide footer',
						hint: 'Credits, version, and source link',
						onSelect: toggleFooter,
					},
				],
			},
			{
				label: 'Your data',
				items: [
					{
						label: 'Delete saved data',
						hint: 'Remove saved data from this browser',
						danger: true,
						onSelect: () => (clearDataOpen = true),
					},
				],
			},
		]}
	>
		{#snippet links()}
			<nav aria-label="ProjectSmith information" class="flex flex-wrap gap-x-4 gap-y-1">
				<a href="#report-guide">How it works</a>
				<a href="https://www.toolsmith.online/">More free tools</a>
			</nav>
		{/snippet}
		{#snippet viewActions()}
			<SegmentedControl label="Right panel view" options={viewOptions} bind:value={view} />
		{/snippet}
		{#if compileError}
			<div class="mt-3 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
				{compileError}
			</div>
		{/if}
		{#if draftSaveFailed}
			<p role="alert" class="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
				Your draft could not be saved in this browser (storage may be full or blocked), so changes will be lost on
				reload. You can keep editing, and downloading the PDF or Typst source still works as a backup. This warning
				clears once saving works again.
			</p>
		{/if}
	</AppHeader>
{/snippet}

{#snippet left()}
	<div id="report-editor">
		<TabBar {tabs} bind:activeTab />

		{#if activeTab === 'summary'}
			<SummaryForm bind:report />
		{:else if activeTab === 'sections'}
			<SectionsForm bind:report />
		{:else if activeTab === 'style'}
			<StyleForm bind:report />
		{:else}
			<DetailsForm bind:report onKindChange={changeKind} />
		{/if}
	</div>
{/snippet}

{#snippet previewPanel()}
	<PreviewPanel showCode={view === 'code'} {typstCode} {preview} {isPreviewLoading} documentLabel="Report" />
{/snippet}

{#snippet footer()}
	<AppFooter name="ProjectSmith" version={__APP_VERSION__} {repoUrl} hidden={$footerStore} onHide={hideFooter}>
		<span>by <a href="https://asternberg.xyz" target="_blank" rel="noopener noreferrer">Austin Sternberg</a></span>
		<span>Built with <a href="https://typst.app" target="_blank" rel="noopener noreferrer">Typst</a></span>
		<span>Your report is saved in this browser and the PDF is built on this device. Nothing you write is uploaded.</span
		>
	</AppFooter>
{/snippet}

<TwoPanelShell {header} {left} preview={previewPanel} {footer} inert={!ready} />

<ConfirmDialog
	bind:open={clearDataOpen}
	title="Delete saved data?"
	confirmLabel="Delete saved data"
	onConfirm={clearBrowserData}
>
	<p>This permanently deletes data saved in this browser:</p>
	<ul class="list-disc space-y-1 pl-5">
		<li>the report draft: cover details, summary, sections, and style</li>
		<li>display preferences such as the hidden footer</li>
	</ul>
</ConfirmDialog>
<StarToast bind:open={starToastOpen} title="ProjectSmith" {repoUrl} />

<ReportGuide />
