<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import MobileWarning from '$lib/components/MobileWarning.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>ProjectSmith | Forge a polished project report</title>
	<meta name="application-name" content="ProjectSmith" />
	<meta
		name="description"
		content="Turn project details into a polished, professionally typeset PDF report, entirely in your browser."
	/>
	<meta property="og:title" content="ProjectSmith" />
	<meta
		property="og:description"
		content="Build final, progress, and student project reports with a live preview and browser-local Typst PDF export."
	/>
</svelte:head>

<MobileWarning />

{@render children()}
