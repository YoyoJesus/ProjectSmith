export type CopyState = 'idle' | 'copying' | 'success' | 'failure';

// Even a missing clipboard API must settle asynchronously so the live region
// can clear its previous message before the same failure is reported again.
async function writeClipboard(text: string) {
	try {
		await navigator.clipboard.writeText(text);
		return 'success' as const;
	} catch {
		return 'failure' as const;
	}
}

export function createCopyFeedback(onChange: (state: CopyState) => void) {
	let pending: Promise<CopyState> | undefined;

	return {
		async copy(text: string) {
			if (pending) return;
			onChange('copying');
			const request = writeClipboard(text);
			pending = request;
			const result = await request;
			if (request !== pending) return;
			pending = undefined;
			onChange(result);
		},
		reset() {
			pending = undefined;
			onChange('idle');
		},
	};
}
