import { createTypstCompiler, createTypstFontBuilder } from '@myriaddreamin/typst.ts/dist/esm/compiler.mjs';
import { _resolveAssets, loadFonts } from '@myriaddreamin/typst.ts/dist/esm/options.init.mjs';
import { beforeEach, expect, it, vi } from 'vitest';
import { createReport, type ProjectReport } from './report';
import { generateTypst } from './typst-generator';

interface NodeFs {
	readFileSync(path: string): Uint8Array<ArrayBuffer>;
	readdirSync(path: string): string[];
}

// Read through globalThis so the test needs no Node type package.
const { readFileSync, readdirSync } = (
	globalThis as unknown as { process: { getBuiltinModule(id: string): NodeFs } }
).process.getBuiltinModule('node:fs');

const fontFiles = _resolveAssets({ assets: ['text'], assetUrlPrefix: '/' }).map((path) => path.slice(1));
const readFont = (file: string) => new Uint8Array(readFileSync(`static/fonts/${file}`));
const getModule = () => readFileSync('static/typst_ts_web_compiler_bg.wasm');

let requested: string[];
let offline: string[];

beforeEach(() => {
	vi.resetModules();
	// The PDF embeds its creation time.
	vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-01-02T12:00:00Z') });
	requested = [];
	offline = [];
	vi.stubGlobal('fetch', async (path: string) => {
		requested.push(path.replace('/fonts/', ''));
		if (offline.some((file) => path.endsWith(file))) return new Response(null, { status: 503 });
		return new Response(readFileSync(`static${path}`), {
			headers: { 'content-type': path.endsWith('.wasm') ? 'application/wasm' : 'font/otf' },
		});
	});
});

function report(changes: Partial<ProjectReport> = {}, kind: ProjectReport['reportKind'] = 'final'): string {
	return generateTypst({ ...createReport(kind), date: '2026-01-02', ...changes });
}

/** Compiles with every hosted font loaded up front, which is what on-demand loading has to match. */
async function pdfWithEveryFont(source: string): Promise<Uint8Array | undefined> {
	const compiler = createTypstCompiler();
	await compiler.init({ getModule, beforeBuild: [loadFonts(fontFiles.map(readFont), { assets: false })] });
	compiler.addSource('/main.typ', source);
	return (await compiler.compile({ mainFilePath: '/main.typ', format: 1, diagnostics: 'none' })).result;
}

// Compared as text: a mismatch in a typed array prints every byte.
const text = (pdf: Uint8Array | undefined) => new TextDecoder('latin1').decode(pdf);

// Regenerate with `npx vitest --run -u src/lib/pdf-compiler.wasm.test.ts` after changing the fonts or typst.ts.
it('describes every hosted font in the order typst.ts loads them', async () => {
	const builder = createTypstFontBuilder();
	await builder.init({ getModule });
	const fonts = [];
	for (const file of fontFiles) {
		fonts.push({ file, font: (await builder.getFontInfo(readFont(file))) as unknown });
	}
	await expect(JSON.stringify(fonts)).toMatchFileSnapshot('./font-info.json');
	expect(readdirSync('static/fonts').filter((file) => file !== 'LICENSE.txt')).toEqual([...fontFiles].sort());
});

it('downloads only the core fonts for a default report', async () => {
	const { compileToPdf } = await import('./pdf-compiler');
	await compileToPdf(report());
	expect(requested.sort()).toEqual([
		'/typst_ts_renderer_bg.wasm',
		'/typst_ts_web_compiler_bg.wasm',
		'LibertinusSerif-Bold.otf',
		'LibertinusSerif-Italic.otf',
		'LibertinusSerif-Regular.otf',
	]);
});

it.each([
	['final', report()],
	['progress, minimal', report({ style: 'minimal' }, 'progress')],
	['student, classic', report({ style: 'classic' }, 'student')],
	['special characters', report({ executiveSummary: 'Ελλάδα Привет é ∑∫√ → ⇒ ✓ █ ℵ 𝔸 你好 😀', title: 'Ωmega ∂x' })],
	['classic special characters', report({ style: 'classic', executiveSummary: 'Ελλάδα Привет ∑∫√ → ✓ █ 𝔸 你好' })],
	['math and code', `${report()}\n$ sum_(i=0)^n x^2 = integral bold(A) $ \`raw *text*\` *$x$* _*both*_`],
])('matches the PDF built with every font loaded: %s', async (_name, source) => {
	const { compileToPdf } = await import('./pdf-compiler');
	const [pdf, concurrent] = await Promise.all([compileToPdf(source), compileToPdf(source)]);
	const expected = await pdfWithEveryFont(source);
	expect(expected?.length).toBeGreaterThan(1000);
	expect(text(pdf)).toBe(text(expected));
	expect(text(concurrent)).toBe(text(expected));
});

it('reports a failed font download, then recovers', async () => {
	const { compileToPdf } = await import('./pdf-compiler');
	const source = report({ title: '𝔸' });
	offline = ['NewCMMath-Regular.otf', 'NewCMMath-Bold.otf', 'NewCMMath-Book.otf'];
	await expect(compileToPdf(source)).rejects.toThrow('503');
	expect(text(await compileToPdf(report()))).toBe(text(await pdfWithEveryFont(report())));
	offline = [];
	expect(text(await compileToPdf(source))).toBe(text(await pdfWithEveryFont(source)));
});
