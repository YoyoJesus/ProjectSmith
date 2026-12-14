import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';
import wasm from 'vite-plugin-wasm';
import { resolveAppVersion } from './src/lib/app-version';

// Read through globalThis so the config needs no Node type package.
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

// Vercel exposes these system variables at build time; locally they are unset, so the label is `Dev`.
const appVersion = resolveAppVersion({
	vercelEnv: env.VERCEL_ENV,
	commitMessage: env.VERCEL_GIT_COMMIT_MESSAGE,
	commitSha: env.VERCEL_GIT_COMMIT_SHA,
	buildDate: new Date(),
});

export default defineConfig({
	plugins: [wasm(), tailwindcss(), sveltekit()],
	optimizeDeps: {
		exclude: ['@myriaddreamin/typst.ts'],
	},
	build: {
		target: 'esnext',
	},
	define: {
		__APP_VERSION__: JSON.stringify(appVersion),
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}'],
				},
			},
		],
	},
});
