<script lang="ts">
	let {
		previewSvg,
		previewStatus,
		previewError,
	}: {
		previewSvg: string;
		previewStatus: 'loading' | 'ready' | 'error';
		previewError: string;
	} = $props();
</script>

<div
	class="flex h-[calc(100vh-10rem)] flex-col items-center overflow-hidden rounded-lg bg-gray-500 p-4 shadow lg:h-full"
>
	<h2 class="mb-4 text-lg font-semibold text-white">
		Report Preview{previewStatus === 'loading' ? ' · Updating' : ''}
	</h2>

	<div class="relative flex min-h-0 w-full flex-1 justify-center">
		{#if previewStatus === 'error'}
			<div class="flex h-full items-center justify-center px-6 text-center" role="alert">
				<div>
					<p class="font-semibold text-white">Preview unavailable</p>
					<p class="mt-1 text-sm text-gray-200">{previewError}</p>
				</div>
			</div>
		{:else if previewSvg}
			<div
				class="preview-document w-full overflow-auto transition-opacity"
				class:opacity-70={previewStatus === 'loading'}
			>
				{@html previewSvg}
			</div>
		{:else}
			<div class="flex h-full items-center justify-center text-gray-200">
				<span>Compiling preview...</span>
			</div>
		{/if}
	</div>
</div>

<style>
	.preview-document :global(svg) {
		display: block;
		width: 100%;
		height: auto;
		margin: 0 auto 1rem;
		background: white;
		box-shadow: 0 8px 25px rgba(35, 40, 37, 0.14);
	}
</style>
