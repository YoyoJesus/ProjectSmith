import { expect, it } from 'vitest';
import { removeOwnedStorageKeys } from 'smithui';
import { OWNED_LOCAL_STORAGE_KEYS } from './storage-keys';
import { REPORT_STORAGE_KEY } from './report-store';

it('removes only owned keys and reports keys that survive removal', () => {
	const map = new Map([
		[REPORT_STORAGE_KEY, '{}'],
		['footerCollapsed', 'true'],
		['starPromptShown', 'true'],
		['unrelated', 'keep'],
	]);
	const storage = {
		getItem: (key: string) => map.get(key) ?? null,
		removeItem: (key: string) => {
			if (key !== 'footerCollapsed') map.delete(key);
		},
	};
	const result = removeOwnedStorageKeys(storage, OWNED_LOCAL_STORAGE_KEYS);
	expect(result.failed).toEqual(['footerCollapsed']);
	expect(map.get('unrelated')).toBe('keep');
	expect(map.has(REPORT_STORAGE_KEY)).toBe(false);
	expect(map.has('starPromptShown')).toBe(false);
});
