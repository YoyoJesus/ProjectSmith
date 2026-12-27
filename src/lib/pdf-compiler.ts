import { TypstSnippet } from '@myriaddreamin/typst.ts/dist/esm/contrib/snippet.mjs';
import type { LoadRemoteAssetsOptions } from '@myriaddreamin/typst.ts/dist/esm/options.init.mjs';
import { downloadBlob } from './browser-download';

export interface PreviewPage {
	pageOffset: number;
	width: number;
	height: number;
}

export interface CompiledPreview {
	svg: string;
	pages: PreviewPage[];
}

export function pageInfoFromSvg(svg: string): PreviewPage[] {
	const pages = [...svg.matchAll(/<g\b[^>]*\bclass="[^"]*\btypst-page\b[^"]*"[^>]*>/g)].map(([tag], pageOffset) => {
		const width = Number(tag.match(/\bdata-page-width="([^"]+)"/)?.[1]);
		const height = Number(tag.match(/\bdata-page-height="([^"]+)"/)?.[1]);
		if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
			throw new Error('Preview page is missing valid dimensions');
		}
		return { pageOffset, width, height };
	});
	if (pages.length === 0) throw new Error('Preview contains no pages');
	return pages;
}

async function loadWasm(path: string): Promise<ArrayBuffer> {
	const response = await fetch(path);
	if (!response.ok) throw new Error(`Unable to load the PDF engine (${response.status}).`);
	return response.arrayBuffer();
}

// typst.ts downloads its default fonts from a CDN unless told where to find them.
export const fontAssets: LoadRemoteAssetsOptions = { assets: ['text'], assetUrlPrefix: '/fonts/' };

// Reports only use the fonts in static/fonts, so one compiler serves every style.
let compiler: Promise<TypstSnippet> | null = null;

function getCompiler(): Promise<TypstSnippet> {
	if (compiler) return compiler;
	const pending = (async () => {
		const snippet = new TypstSnippet();
		snippet.setCompilerInitOptions({ getModule: () => loadWasm('/typst_ts_web_compiler_bg.wasm') });
		snippet.setRendererInitOptions({ getModule: () => loadWasm('/typst_ts_renderer_bg.wasm') });
		snippet.use(TypstSnippet.preloadFontAssets(fontAssets));
		await snippet.pdf({ mainContent: '' });
		return snippet;
	})();
	compiler = pending;
	pending.catch(() => {
		if (compiler === pending) compiler = null;
	});
	return pending;
}

export async function initCompiler(): Promise<void> {
	await getCompiler();
}

export async function compileToPdf(source: string): Promise<Uint8Array> {
	const typst = await getCompiler();
	const pdf = await typst.pdf({ mainContent: source });
	if (!pdf) throw new Error('The PDF engine returned no data.');
	return pdf;
}

export async function compileToPreview(source: string): Promise<CompiledPreview> {
	const typst = await getCompiler();
	const vector = await typst.vector({ mainContent: source });
	if (!vector) throw new Error('Preview compilation returned no data.');

	const renderer = await typst.getRenderer();
	return renderer.runWithSession({ format: 'vector', artifactContent: vector }, async (session) => {
		const svg = await session.renderSvg({});
		// Page sizes come from the SVG: retrievePagesInfo() leaks WASM handles inside a session.
		return { svg, pages: pageInfoFromSvg(svg) };
	});
}

export function downloadPdf(data: Uint8Array, filename: string): void {
	downloadBlob(new Blob([new Uint8Array(data)], { type: 'application/pdf' }), filename);
}
