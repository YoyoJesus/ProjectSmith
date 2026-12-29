<script lang="ts">
	import { onMount } from 'svelte';
	import AppHeader from '$lib/components/AppHeader.svelte';
	import AppFooter from '$lib/components/AppFooter.svelte';
	import ClearDataModal from '$lib/components/ClearDataModal.svelte';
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
	import { footerStore } from '$lib/footer-store';
	import { loadReport, saveReport } from '$lib/report-store';
	import { OWNED_LOCAL_STORAGE_KEYS, removeOwnedStorageKeys } from '$lib/clear-browser-data';
	import { hasSeenStarPrompt, markStarPromptSeen } from '$lib/star-prompt';
	import { createReport, makeSections, sectionsAreTemplate, type ProjectReport, type ReportKind } from '$lib/report';
	import { generateTypst, summaryLabel } from '$lib/typst-generator';

	let report = $state<ProjectReport>(createReport());
	let activeTab = $state('details');
	let showCode = $state(false);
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
		markStarPromptSeen(window.localStorage);
		starToastOpen = true;
	}

	function fileName(extension: string): string {
		const stem =
			report.projectName
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, '-')
				.replace(/^-|-$/g, '') || 'project';
		return `${stem}-report.${extension}`;
	}

	async function downloadPdfFile() {
		isCompiling = true;
		compileError = null;
		try {
			downloadPdf(await compileToPdf(typstCode), fileName('pdf'));
			showStarPrompt();
		} catch (error) {
			console.error('PDF compilation failed:', error);
			compileError = 'The PDF could not be built. Try again, or reload the page.';
		} finally {
			isCompiling = false;
		}
	}

	function downloadTypstFile() {
		downloadBlob(new Blob([typstCode], { type: 'text/plain;charset=utf-8' }), fileName('typ'));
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
		draftSaveFailed = false;
		// Saving resumes with the next edit, not with the reset itself.
		queueMicrotask(() => (loaded = true));
		if (failed.length) {
			return 'The page was reset, but browser storage could not confirm removal of all saved data. Check your browser storage settings and try again.';
		}
		return null;
	}
</script>

<!--
	Locked to the viewport from lg up so the page itself never scrolls: main takes
	the leftover space and the two panels scroll inside it. Below lg the panels stack,
	so the page scrolls normally there.
-->
<div class="flex min-h-screen flex-col bg-gray-100 lg:h-screen lg:overflow-hidden" inert={!ready}>
	<AppHeader
		bind:showCode
		{isCompiling}
		canDownload={true}
		{compileError}
		onDownload={downloadPdfFile}
		onDownloadTypst={downloadTypstFile}
		onClearData={() => (clearDataOpen = true)}
	/>

	<main class="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:min-h-0 lg:flex-1 lg:px-8">
		{#if draftSaveFailed}
			<p role="alert" class="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
				Your draft could not be saved in this browser (storage may be full or blocked), so changes will be lost on
				reload. You can keep editing, and downloading the PDF or Typst source still works as a backup. This warning
				clears once saving works again.
			</p>
		{/if}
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
