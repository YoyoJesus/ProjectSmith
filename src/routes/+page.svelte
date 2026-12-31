<script lang="ts">
	import { onMount } from 'svelte';
	import AppHeader from '$lib/components/AppHeader.svelte';
	import AppFooter from '$lib/components/AppFooter.svelte';
	import PageMetadata from '$lib/components/PageMetadata.svelte';
	import ReportGuide from '$lib/components/ReportGuide.svelte';
	import ClearDataModal from '$lib/components/ClearDataModal.svelte';
	import MobileWarning from '$lib/components/MobileWarning.svelte';
	import PreviewPanel from '$lib/components/PreviewPanel.svelte';
	import StarToast from '$lib/components/StarToast.svelte';
	import TabBar from '$lib/components/TabBar.svelte';
	import DetailsForm from '$lib/components/forms/DetailsForm.svelte';
	import SectionsForm from '$lib/components/forms/SectionsForm.svelte';
	import StyleForm from '$lib/components/forms/StyleForm.svelte';
	import SummaryForm from '$lib/components/forms/SummaryForm.svelte';
	import { compileToPdf, compileToPreview, downloadPdf, initCompiler, type CompiledPreview } from '$lib/pdf-compiler';
	import { createPreviewScheduler } from '$lib/preview-scheduler';
	import { downloadBlob } from '$lib/browser-download';
	import { reportFilename } from '$lib/report-filename';
	import { footerStore } from '$lib/footer-store';
	import { loadReport, saveReport } from '$lib/report-store';
	import { OWNED_LOCAL_STORAGE_KEYS, removeOwnedStorageKeys } from '$lib/clear-browser-data';
	import { hasSeenStarPrompt, markStarPromptSeen } from '$lib/star-prompt';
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

	let report = $state<ProjectReport>(createReport());
	let activeTab = $state('details');
	let showCode = $state(false);
	let isCompiling = $state(false);
	let compileError = $state<string | null>(null);
	let preview = $state<CompiledPreview | null>(null);
	let isPreviewLoading = $state(true);
	let clearDataOpen = $state(false);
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
		{ id: 'style', label: 'Style' },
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
		starPromptSeen = hasSeenStarPrompt(window.localStorage);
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
		if (loaded) saveReport(window.localStorage, snapshot);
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
		markStarPromptSeen(window.localStorage);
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
		showCode = false;
		compileError = null;
		starToastOpen = false;
		starPromptSeen = false;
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

<!-- On desktop the panels fill the first viewport and scroll independently above the guide. -->
<div class="flex min-h-screen flex-col bg-gray-100 lg:h-screen lg:overflow-hidden">
	<AppHeader
		bind:showCode
		{ready}
		{isCompiling}
		canDownload={true}
		{compileError}
		onDownload={downloadPdfFile}
		onDownloadTypst={downloadTypstFile}
		onClearData={() => (clearDataOpen = true)}
	/>

	<main
		id="report-editor"
		class="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:min-h-0 lg:flex-1 lg:px-8"
		inert={!ready}
	>
		<div class="grid grid-cols-1 gap-6 lg:h-full lg:min-h-0 lg:grid-cols-2">
			<div class="max-h-[calc(100vh-10rem)] overflow-auto rounded-lg bg-white p-6 shadow lg:h-full lg:max-h-none">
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

			<PreviewPanel {showCode} {typstCode} {preview} {isPreviewLoading} documentLabel="Report" />
		</div>
	</main>

	<AppFooter />
	<ClearDataModal bind:open={clearDataOpen} onConfirm={clearBrowserData} />
	<StarToast bind:open={starToastOpen} />
</div>

<ReportGuide />
