import { describe, expect, it } from 'vitest';
import { reportFilename } from './report-filename';

describe('reportFilename', () => {
	it.each([
		['Café Über', 'café-über'],
		['Re\u0301sume\u0301 Tool', 'résumé-tool'],
		['プロジェクト', 'プロジェクト'],
		['星空计划 ٢', '星空计划-٢'],
		['हिन्दी', 'हिन्दी'],
		['My Project', 'my-project'],
		[' /Draft\\:*?"<>| Final... ', 'draft-final'],
		['', 'project'],
		['... / \u0301', 'project'],
	])('names both downloads for "%s"', (name, stem) => {
		expect(reportFilename(name, 'pdf')).toBe(`${stem}-report.pdf`);
		expect(reportFilename(name, 'typ')).toBe(`${stem}-report.typ`);
	});
});
