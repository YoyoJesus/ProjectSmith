import { afterEach, describe, expect, it, vi } from 'vitest';
import { createCopyFeedback } from './copy-feedback';

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('copy feedback', () => {
	it('clears the previous failure before reporting another missing clipboard API', async () => {
		vi.stubGlobal('navigator', {});
		const change = vi.fn();
		const feedback = createCopyFeedback(change);
		await feedback.copy('one');
		expect(change).toHaveBeenLastCalledWith('failure');
		const second = feedback.copy('two');
		expect(change).toHaveBeenLastCalledWith('copying');
		await second;
		expect(change).toHaveBeenLastCalledWith('failure');
		feedback.reset();
		expect(change).toHaveBeenLastCalledWith('idle');
	});

	it('permits a successful retry after clipboard access was denied', async () => {
		const writeText = vi.fn().mockRejectedValueOnce(new Error('denied')).mockResolvedValueOnce(undefined);
		vi.stubGlobal('navigator', { clipboard: { writeText } });
		const change = vi.fn();
		const feedback = createCopyFeedback(change);
		await feedback.copy('one');
		expect(change).toHaveBeenLastCalledWith('failure');
		await feedback.copy('two');
		expect(writeText).toHaveBeenLastCalledWith('two');
		expect(change).toHaveBeenLastCalledWith('success');
	});

	it('blocks duplicate writes and ignores an old completion after leaving code view', async () => {
		let finish!: () => void;
		const first = new Promise<void>((resolve) => (finish = resolve));
		const writeText = vi.fn().mockReturnValueOnce(first).mockRejectedValueOnce(new Error('denied'));
		vi.stubGlobal('navigator', { clipboard: { writeText } });
		const change = vi.fn();
		const feedback = createCopyFeedback(change);
		const old = feedback.copy('old');
		await feedback.copy('duplicate');
		expect(writeText).toHaveBeenCalledOnce();
		feedback.reset();
		await feedback.copy('new');
		expect(change).toHaveBeenLastCalledWith('failure');
		finish();
		await old;
		expect(change).toHaveBeenLastCalledWith('failure');
	});
});
