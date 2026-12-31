import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import HomePage from './+page.svelte';

it('renders the canonical URL and social cards in the initial HTML', () => {
	const { head } = render(HomePage);
	expect(head).toContain('<title>Project Report Generator, Free PDF | ProjectSmith</title>');
	expect(head).toContain('rel="canonical" href="https://project.toolsmith.online/"');
	expect(head).toContain('property="og:image" content="https://project.toolsmith.online/projectsmith-social.png"');
	expect(head).toContain('name="twitter:card" content="summary_large_image"');
});

it('describes a free web application without ratings', () => {
	const { head } = render(HomePage);
	const json = head.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
	const application: unknown = JSON.parse(json ?? 'null');
	expect(application).toMatchObject({
		'@type': 'WebApplication',
		name: 'ProjectSmith',
		url: 'https://project.toolsmith.online/',
		offers: { price: 0 },
	});
	expect(application).not.toHaveProperty('aggregateRating');
	expect(application).not.toHaveProperty('review');
});

it('renders one descriptive heading, a guide, and a Toolsmith link outside the footer', () => {
	const { body } = render(HomePage);
	expect(body.match(/<h1\b/g)).toHaveLength(1);
	expect(body).toContain('Free project report generator</h1>');
	expect(body).toContain('id="report-editor"');
	expect(body).toContain('id="report-guide"');
	expect(body).toContain('src="/sample-project-report.webp"');
	expect(body).toContain('href="/sample-project-report.webp"');
	expect(body).toContain('Frequently asked questions');
	expect(body.split('</header>')[0]).toMatch(/href="https:\/\/www\.toolsmith\.online\/"[^>]*>More free tools<\/a>/);
});
