import { describe, expect, it } from 'vitest';
import { createReport } from './report';
import { displayDate, generateTypst, summaryLabel, typstString } from './typst-generator';

describe('typstString', () => {
	it('escapes strings that could become Typst source', () => {
		expect(typstString('A "quote" \\ path\nnext')).toBe('"A \\"quote\\" \\\\ path\\nnext"');
	});
});

describe('displayDate', () => {
	it('turns an ISO date into prose', () => {
		expect(displayDate('2026-09-16')).toBe('September 16, 2026');
	});

	it('leaves anything that is not an ISO date alone', () => {
		expect(displayDate('Q3 2026')).toBe('Q3 2026');
		expect(displayDate('')).toBe('');
	});
});

describe('summaryLabel', () => {
	it('calls the summary an abstract only for student reports', () => {
		expect(summaryLabel('student')).toBe('Abstract');
		expect(summaryLabel('final')).toBe('Executive summary');
		expect(summaryLabel('progress')).toBe('Executive summary');
	});
});

describe('generateTypst', () => {
	it('creates a report with metadata and numbered sections', () => {
		const report = createReport('final');
		report.projectName = 'Northstar';
		report.sections = [{ id: 'one', title: 'Outcome', content: 'The project shipped.' }];
		const source = generateTypst(report);

		expect(source).toContain('Northstar');
		expect(source).toContain('#heading(level: 1)[#("Outcome")]');
		expect(source).toContain('#("The project shipped.")');
		expect(source).toContain('#set heading(numbering: "1.")');
	});

	/**
	 * A string literal in markup position renders its own quotation marks, which
	 * previously wrapped every title, heading, paragraph, and bullet in the PDF.
	 */
	it('never places a raw string literal in markup position', () => {
		const report = createReport('final');
		report.title = 'Quarterly "Review"';
		report.sections[0].content = 'A paragraph.\n\n- A bullet';
		const source = generateTypst(report);

		expect(source).not.toMatch(/\[\s*"/);
	});

	it('falls back from invalid colors and renders bullet lines as list items', () => {
		const report = createReport('progress');
		report.accentColor = 'not-a-color';
		report.sections[0].content = '- First item\n- Second item';
		const source = generateTypst(report);

		expect(source).toContain('rgb("315C4C")');
		expect(source).toContain('#list([#("First item")], [#("Second item")])');
	});

	it('keeps the page number in the footer it installs', () => {
		const source = generateTypst(createReport('final'));

		expect(source).toContain('counter(page).display("1")');
	});

	it('includes a contents page only when there are enough sections to navigate', () => {
		const long = createReport('final');
		expect(generateTypst(long)).toContain('#outline(');

		const short = createReport('final');
		short.sections = short.sections.slice(0, 2);
		expect(generateTypst(short)).not.toContain('#outline(');
	});

	it('omits the contents page from the minimal style regardless of length', () => {
		const report = createReport('final');
		report.style = 'minimal';

		expect(generateTypst(report)).not.toContain('#outline(');
	});

	it('drops sections that have neither a title nor content', () => {
		const report = createReport('final');
		report.sections = [
			{ id: 'one', title: 'Kept', content: 'Body text.' },
			{ id: 'two', title: '   ', content: '  ' },
		];
		const source = generateTypst(report);

		expect(source).toContain('#("Kept")');
		expect(source.match(/#heading\(level: 1\)\[/g)).toHaveLength(1);
	});

	it('only uses fonts bundled with the compiler so nothing is fetched at render time', () => {
		for (const style of ['editorial', 'classic', 'minimal'] as const) {
			const report = createReport('final');
			report.style = style;
			const fonts = [...generateTypst(report).matchAll(/font: "([^"]+)"/g)].map((match) => match[1]);

			expect(fonts.length).toBeGreaterThan(0);
			for (const font of fonts) {
				expect(['Libertinus Serif', 'New Computer Modern']).toContain(font);
			}
		}
	});
});
