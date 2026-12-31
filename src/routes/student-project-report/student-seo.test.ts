import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { makeSections } from '$lib/report';
import HomePage from '../+page.svelte';
import StudentPage from './+page.svelte';

it('renders a distinct canonical student guide and links it from the homepage', () => {
	const { head, body } = render(StudentPage);
	expect(head).toContain('<title>How to Write a Student Project Report | ProjectSmith</title>');
	expect(head).toContain('rel="canonical" href="https://project.toolsmith.online/student-project-report/"');
	expect(body.match(/<h1\b/g)).toHaveLength(1);
	expect(body).toContain('Open the free report editor');
	expect(render(HomePage).body).toContain('href="/student-project-report/"');
});

it('renders all sections of the actual student outline and a worked abstract', () => {
	const { body } = render(StudentPage);
	for (const { title } of makeSections('student')) {
		expect(body).toContain(`>${title}</dt>`);
	}
	expect(body).toContain('70 g for the folded bridges');
	expect(body).toContain('Before you submit');
});
