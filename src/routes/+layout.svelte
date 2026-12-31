<script lang="ts">
	import '../app.css';
	import MobileWarning from '$lib/components/MobileWarning.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<meta name="application-name" content="ProjectSmith" />
</svelte:head>

<MobileWarning />

{@render children()}
