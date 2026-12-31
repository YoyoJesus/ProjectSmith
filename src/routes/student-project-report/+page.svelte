<script lang="ts">
	import PageMetadata from '$lib/components/PageMetadata.svelte';

	const title = 'How to Write a Student Project Report | ProjectSmith';
	const description =
		'Write a student project report with a worked example, an abstract template, and a checklist for reviewing your submission.';
	const url = 'https://project.toolsmith.online/student-project-report/';
</script>

<PageMetadata {title} {description} {url} />

<header class="bg-white shadow-sm">
	<nav aria-label="ProjectSmith navigation" class="mx-auto flex max-w-4xl flex-wrap gap-x-6 gap-y-2 px-4 py-4 sm:px-6">
		<a href="/" class="font-semibold text-gray-900 underline-offset-2 hover:underline">ProjectSmith</a>
		<a href="https://www.toolsmith.online/" class="text-blue-700 underline underline-offset-2">More free tools</a>
	</nav>
</header>

<main class="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
	<div class="rounded-lg bg-white p-6 shadow sm:p-8">
		<h1 class="text-3xl font-bold">How to write a student project report</h1>
		<p class="mt-3 max-w-prose text-gray-700">
			Use your assignment rubric to decide what the report must cover. Then use this outline to connect your project
			question, the work you did, and the evidence for your conclusion. The worked example uses fictional data from a
			classroom paper bridge test.
		</p>
		<a href="/" class="mt-5 inline-flex rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
			Open the free report editor
		</a>
	</div>

	<section aria-labelledby="student-outline" class="rounded-lg bg-white p-6 shadow sm:p-8">
		<h2 id="student-outline" class="text-xl font-bold">Student project report outline and example</h2>
		<p class="mt-2 text-gray-700">
			The headings below match the starter sections in ProjectSmith’s Student report. Adjust their names and order to
			match your assignment.
		</p>
		<dl class="mt-5 space-y-4 text-gray-700">
			<div>
				<dt class="font-semibold text-gray-900">Introduction</dt>
				<dd class="mt-1">
					Introduce the project and its question. Can a folded paper bridge hold more mass than a flat sheet?
				</dd>
			</div>
			<div>
				<dt class="font-semibold text-gray-900">Objectives</dt>
				<dd class="mt-1">
					Define the comparison and how you will measure it. Record the maximum load each design holds.
				</dd>
			</div>
			<div>
				<dt class="font-semibold text-gray-900">Methodology</dt>
				<dd class="mt-1">
					Describe materials, conditions, and the steps someone would need to repeat your work. Span the same 15 cm gap
					with identical sheets. Add 10 g loads to the center until each bridge collapses. Record the last load it held
					and repeat three times with fresh sheets for each design.
				</dd>
			</div>
			<div>
				<dt class="font-semibold text-gray-900">Results</dt>
				<dd class="mt-1">
					Report what you observed with units. The flat bridges held 20 g, 20 g, and 30 g. The folded bridges held 60 g,
					70 g, and 80 g. Their mean loads were about 23 g and 70 g, respectively.
				</dd>
			</div>
			<div>
				<dt class="font-semibold text-gray-900">Discussion</dt>
				<dd class="mt-1">
					Explain what the results tell you and what limits the comparison. The folded design held more in all three
					runs. The 10 g load increments limit measurement precision, and all trials used one paper type and span.
				</dd>
			</div>
			<div>
				<dt class="font-semibold text-gray-900">Conclusion</dt>
				<dd class="mt-1">
					Answer the original question within the scope of your evidence. The folded bridge held more mass in this test.
					A follow-up could compare the same designs over several spans.
				</dd>
			</div>
		</dl>
	</section>

	<section aria-labelledby="student-abstract" class="rounded-lg bg-white p-6 shadow sm:p-8">
		<h2 id="student-abstract" class="text-xl font-bold">Write the abstract after the results</h2>
		<p class="mt-2 text-gray-700">
			Summarize the question, method, main result, and conclusion in one paragraph, or follow the length your rubric
			sets. Use this example as a model for what to include.
		</p>
		<blockquote class="mt-4 border-l-4 border-blue-200 bg-gray-50 px-4 py-3 text-gray-700">
			This project tested whether folding a sheet of paper increased the load it could support across a 15 cm gap. We
			tested three flat and three folded bridges with loads in 10 g steps. The flat bridges supported about 23 g on
			average, compared with 70 g for the folded bridges. Folding increased the supported load under these conditions.
		</blockquote>
	</section>

	<section aria-labelledby="student-checklist" class="rounded-lg bg-white p-6 shadow sm:p-8">
		<h2 id="student-checklist" class="text-xl font-bold">Before you submit</h2>
		<ol class="mt-3 list-decimal space-y-3 pl-5 text-gray-700">
			<li>
				In the editor, choose <strong>Student report</strong> under Details. If you already have a draft, download its Typst
				source first. Switching report types replaces the current sections after confirmation if they have edits.
			</li>
			<li>
				Replace the starter prompts with your own work. Add sections your rubric requires, such as References, and use
				the citation style your course specifies.
			</li>
			<li>
				Check that the abstract and conclusion agree with the numbers in Results. Fill in your cover details, review the
				page breaks in Preview, then download and open the PDF before submitting it.
			</li>
		</ol>
	</section>
</main>
