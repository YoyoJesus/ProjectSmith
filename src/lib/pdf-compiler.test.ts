import { expect, it } from 'vitest';
import { pageInfoFromSvg } from './pdf-compiler';

it('reads each page size from the rendered SVG', () => {
	const svg =
		'<svg><g class="typst-page" data-page-width="612" data-page-height="792"></g><g class="typst-page x" data-page-width="612" data-page-height="792"></g></svg>';
	expect(pageInfoFromSvg(svg)).toEqual([
		{ pageOffset: 0, width: 612, height: 792 },
		{ pageOffset: 1, width: 612, height: 792 },
	]);
});

it('rejects previews without valid pages', () => {
	expect(() => pageInfoFromSvg('<svg></svg>')).toThrow('no pages');
	expect(() => pageInfoFromSvg('<svg><g class="typst-page" data-page-width="0"></g></svg>')).toThrow('dimensions');
});
