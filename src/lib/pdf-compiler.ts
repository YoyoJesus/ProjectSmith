import type { TypstSnippet } from '@myriaddreamin/typst.ts/dist/esm/contrib/snippet.mjs';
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

async function load(path: string): Promise<Response> {
	const response = await fetch(path);
	if (!response.ok) throw new Error(`Unable to load the PDF engine (${response.status}).`);
	return response;
}

// The default report uses exactly these, so they download alongside the compiler.
const CORE_FONTS = ['LibertinusSerif-Regular.otf', 'LibertinusSerif-Bold.otf', 'LibertinusSerif-Italic.otf'];

const fontData = new Map<string, Uint8Array>();
// Fonts the current resolver was asked for before they were downloaded.
const missingFonts = new Set<string>();
let fontMisses = 0;

async function loadFont(file: string): Promise<void> {
	if (fontData.has(file)) return;
	const response = await load(`/fonts/${file}`);
	fontData.set(file, new Uint8Array(await response.arrayBuffer()));
}

/** Tells the compiler about every hosted font, so font fallback does not depend on which are downloaded. */
async function installFonts(typst: TypstSnippet): Promise<void> {
	const [{ createTypstFontBuilder }, { default: fonts }] = await Promise.all([
		import('@myriaddreamin/typst.ts/dist/esm/compiler.mjs'),
		import('./font-info.json'),
	]);
	const compiler = await typst.getCompiler();
	const builder = createTypstFontBuilder();
	await builder.init();
	for (const { file, font } of fonts) {
		await builder.addLazyFont(font, () => {
			const data = fontData.get(file);
			if (data) return data;
			missingFonts.add(file);
			fontMisses += 1;
			return new Uint8Array();
		});
	}
	await builder.build(async (resolver) => {
		compiler.setFonts(resolver);
		missingFonts.clear();
	});
}

let fontUpdate: Promise<void> | null = null;

function loadMissingFonts(typst: TypstSnippet): Promise<void> {
	fontUpdate ??= (async () => {
		try {
			await Promise.all([...missingFonts].map(loadFont));
		} finally {
			// A resolver remembers a font it could not read, so replace it even when a download failed.
			await installFonts(typst);
		}
	})().finally(() => (fontUpdate = null));
	return fontUpdate;
}

let compiler: Promise<TypstSnippet> | null = null;

function getCompiler(): Promise<TypstSnippet> {
	if (compiler) return compiler;
	const pending = (async () => {
		// Everything the first preview needs downloads at once instead of one after another.
		const compilerWasm = load('/typst_ts_web_compiler_bg.wasm');
		const rendererWasm = load('/typst_ts_renderer_bg.wasm');
		const build = async () => {
			const { TypstSnippet } = await import('@myriaddreamin/typst.ts/dist/esm/contrib/snippet.mjs');
			const snippet = new TypstSnippet();
			snippet.setCompilerInitOptions({ getModule: () => compilerWasm });
			snippet.setRendererInitOptions({ getModule: () => rendererWasm });
			snippet.use(TypstSnippet.disableDefaultFontAssets());
			await Promise.all([snippet.getCompiler(), snippet.getRenderer()]);
			return snippet;
		};
		const [snippet] = await Promise.all([
			build(),
			compilerWasm,
			rendererWasm,
			...CORE_FONTS.map(loadFont),
			import('./font-info.json'),
		]);
		await installFonts(snippet);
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

/** Compiles, then downloads any font the report turned out to need and compiles again. */
async function compileWithFonts(
	run: (typst: TypstSnippet) => Promise<Uint8Array | undefined>,
): Promise<Uint8Array | undefined> {
	const typst = await getCompiler();
	for (;;) {
		if (missingFonts.size) await loadMissingFonts(typst);
		const missesBefore = fontMisses;
		const result = await run(typst);
		if (fontMisses === missesBefore) return result;
	}
}

export async function compileToPdf(source: string): Promise<Uint8Array> {
	const pdf = await compileWithFonts((typst) => typst.pdf({ mainContent: source }));
	if (!pdf) throw new Error('The PDF engine returned no data.');
	return pdf;
}

export async function compileToPreview(source: string): Promise<CompiledPreview> {
	const vector = await compileWithFonts((typst) => typst.vector({ mainContent: source }));
	if (!vector) throw new Error('Preview compilation returned no data.');

	const renderer = await (await getCompiler()).getRenderer();
	return renderer.runWithSession({ format: 'vector', artifactContent: vector }, async (session) => {
		const svg = await session.renderSvg({});
		// Page sizes come from the SVG: retrievePagesInfo() leaks WASM handles inside a session.
		return { svg, pages: pageInfoFromSvg(svg) };
	});
}

export function downloadPdf(data: Uint8Array, filename: string): void {
	downloadBlob(new Blob([new Uint8Array(data)], { type: 'application/pdf' }), filename);
}
