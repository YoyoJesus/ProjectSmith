import { describe, expect, it } from 'vitest';
import { createReport } from './report';
import { generateTypst, typstString } from './typst-generator';

describe('typstString', () => {
	it('escapes strings that could become Typst source', () => {
		expect(typstString('A "quote" \\ path\nnext')).toBe('"A \\"quote\\" \\\\ path\\nnext"');
	});
});

describe('generateTypst', () => {
	it('creates a report with metadata and numbered sections', () => {
		const report = createReport('final');
		report.projectName = 'Northstar';
		report.sections = [{ id: 'one', title: 'Outcome', content: 'The project shipped.' }];
		const source = generateTypst(report);

		expect(source).toContain('Northstar');
		expect(source).toContain('01  Outcome');
		expect(source).toContain('The project shipped.');
	});

	it('falls back from invalid colors and renders bullet lines as list items', () => {
		const report = createReport('progress');
		report.accentColor = 'not-a-color';
		report.sections[0].content = '- First item\n- Second item';
		const source = generateTypst(report);

		expect(source).toContain('rgb("315C4C")');
		expect(source).toContain('#list.item["First item"]');
	});
});
