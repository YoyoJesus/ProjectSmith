import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(root, 'static'), { recursive: true });

const files = [
	[
		'@myriaddreamin/typst-ts-web-compiler/pkg/typst_ts_web_compiler_bg.wasm',
		'typst_ts_web_compiler_bg.wasm'
	],
	['@myriaddreamin/typst-ts-renderer/pkg/typst_ts_renderer_bg.wasm', 'typst_ts_renderer_bg.wasm']
];

for (const [source, destination] of files) {
	copyFileSync(join(root, 'node_modules', source), join(root, 'static', destination));
}
