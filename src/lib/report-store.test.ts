import { describe, expect, it, vi } from 'vitest';
import { createReport, MAX_SECTIONS, sanitizeReport, sectionsAreTemplate } from './report';
import { loadReport, REPORT_STORAGE_KEY, saveReport } from './report-store';

function memoryStorage(initial: Record<string, string> = {}) {
	const map = new Map(Object.entries(initial));
	return {
		getItem: (key: string) => map.get(key) ?? null,
		setItem: (key: string, value: string) => void map.set(key, value),
	};
}

describe('report storage', () => {
	it('round-trips a saved report under the versioned key', () => {
		const storage = memoryStorage();
		const report = createReport('progress');
		report.projectName = 'Sample Project';
		report.date = '2025-08-09';
		expect(saveReport(storage, report)).toBe(true);
		expect(storage.getItem(REPORT_STORAGE_KEY)).not.toBeNull();
		expect(loadReport(storage)).toEqual(report);
	});

	it.each([
		['America/New_York', '2026-12-27T03:46:32Z', '2026-12-26'],
		['Asia/Tokyo', '2026-12-26T17:15:00Z', '2026-12-27'],
	])('defaults a new report to the local date in %s', (zone, instant, localDate) => {
		vi.stubEnv('TZ', zone);
		vi.useFakeTimers();
		try {
			vi.setSystemTime(new Date(instant));
			expect(createReport().date).toBe(localDate);
			expect(loadReport(memoryStorage()).date).toBe(localDate);
		} finally {
			vi.useRealTimers();
			vi.unstubAllEnvs();
		}
	});

	it('falls back to a new report for missing or corrupt data', () => {
		expect(loadReport(memoryStorage()).reportKind).toBe('final');
		expect(loadReport(memoryStorage({ [REPORT_STORAGE_KEY]: '{not json' })).sections.length).toBeGreaterThan(0);
		expect(loadReport(undefined).title).toBe('Project Report');
	});

	it('keeps working when storage throws', () => {
		const blocked = {
			getItem: () => {
				throw new Error('blocked');
			},
			setItem: () => {
				throw new Error('full');
			},
		};
		expect(loadReport(blocked).reportKind).toBe('final');
		expect(saveReport(blocked, createReport())).toBe(false);
		expect(saveReport(undefined, createReport())).toBe(false);
	});
});

describe('sanitizeReport', () => {
	it('replaces invalid enums, colors, and field types', () => {
		const report = sanitizeReport({
			reportKind: 'novel',
			style: 'neon',
			accentColor: 'red;}',
			title: 42,
			sections: [null, { title: 'Kept', content: 'Body' }],
		});
		expect(report.reportKind).toBe('final');
		expect(report.style).toBe('editorial');
		expect(report.accentColor).toBe('315C4C');
		expect(report.title).toBe('Project Report');
		expect(report.sections).toEqual([{ id: 'saved-1', title: 'Kept', content: 'Body' }]);
	});

	it('caps section count and field length', () => {
		const report = sanitizeReport({
			sections: Array.from({ length: MAX_SECTIONS + 5 }, (_, i) => ({
				id: `s${i}`,
				title: 'x'.repeat(500),
				content: '',
			})),
		});
		expect(report.sections).toHaveLength(MAX_SECTIONS);
		expect(report.sections[0].title).toHaveLength(120);
	});
});

describe('sectionsAreTemplate', () => {
	it('detects untouched default sections', () => {
		const report = createReport('student');
		expect(sectionsAreTemplate(report.sections, 'student')).toBe(true);
		report.sections[0].content = 'Edited';
		expect(sectionsAreTemplate(report.sections, 'student')).toBe(false);
	});
});
