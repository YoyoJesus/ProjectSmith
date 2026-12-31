import { describe, expect, it } from 'vitest';
import { removeReportSection, type ReportSection } from './report';

const make = (...ids: string[]): ReportSection[] => ids.map((id) => ({ id, title: id, content: '' }));

describe('removing a report section', () => {
	it.each([
		[0, ['b', 'c'], 'b'],
		[1, ['a', 'c'], 'c'],
		[2, ['a', 'b'], 'b'],
	] as const)('selects the neighboring section after removing index %i', (index, remaining, focusId) => {
		const sections = make('a', 'b', 'c');
		expect(removeReportSection(sections, index)?.id).toBe(focusId);
		expect(sections.map((section) => section.id)).toEqual(remaining);
	});

	it('returns the sole survivor but never removes the final section', () => {
		const sections = make('a', 'b');
		expect(removeReportSection(sections, 1)).toBe(sections[0]);
		expect(removeReportSection(sections, 0)).toBeUndefined();
		expect(sections).toEqual(make('a'));
	});

	it.each([-1, 2, 0.5])('leaves the report alone for invalid index %s', (index) => {
		const sections = make('a', 'b');
		expect(removeReportSection(sections, index)).toBeUndefined();
		expect(sections).toEqual(make('a', 'b'));
	});
});
