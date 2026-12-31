<script lang="ts">
	const linkClass =
		'rounded-sm text-blue-700 underline underline-offset-2 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';
</script>

<section id="report-guide" aria-labelledby="report-guide-title" class="border-t border-gray-200 bg-white text-gray-700">
	<div class="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-12 sm:px-6 lg:px-8">
		<div class="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
			<div>
				<h2 id="report-guide-title" class="text-2xl font-bold text-gray-900">How to make a project report</h2>
				<ol class="mt-4 list-decimal space-y-3 pl-5">
					<li>
						<strong>Choose a report type in Details.</strong> Use Final report for outcomes and lessons, Progress report for
						milestones and blockers, or Student report for methodology and discussion. Fill in the cover details.
					</li>
					<li>
						<strong>Write your summary and sections.</strong> Start with the executive summary or abstract. Replace the example
						prompts with your work, then add, reorder, or remove sections to suit the report.
					</li>
					<li>
						<strong>Check the preview and download.</strong> Choose an editorial, classic, or minimal style. Review the page
						breaks in Preview, then select Download PDF.
					</li>
				</ol>
			</div>
			<figure class="w-full max-w-sm">
				<a href="/sample-project-report.webp" class="block {linkClass}">
					<img
						src="/sample-project-report.webp"
						alt="Sample report page showing the seed library pilot's overview, scope, and results"
						width="720"
						height="932"
						loading="lazy"
						class="h-auto w-full border border-gray-200 shadow"
					/>
					<span class="mt-2 block text-sm">Open the sample image</span>
				</a>
				<figcaption class="mt-2 text-sm text-gray-600">
					Sample project report. The Neighborhood Seed Library example uses fictional data and the Editorial style.
				</figcaption>
			</figure>
		</div>
		<div>
			<h2 class="text-2xl font-bold text-gray-900">From outline to PDF in one editor</h2>
			<p class="mt-4 max-w-3xl">
				Each report type starts with a different outline. Typst handles the layout while you write, and the paginated
				preview shows how the PDF will look. ProjectSmith compiles the report on your device.
			</p>
		</div>

		<div>
			<h2 class="text-2xl font-bold text-gray-900">Frequently asked questions</h2>
			<dl class="mt-4 grid gap-x-12 gap-y-6 md:grid-cols-2">
				<div>
					<dt class="font-semibold text-gray-900">Is ProjectSmith free?</dt>
					<dd class="mt-1">Yes. The editor and both downloads are free to use without an account.</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">Where is my draft saved?</dt>
					<dd class="mt-1">
						The editor saves to this browser’s local storage when available. Report text stays on your device. Use
						<strong>More &gt; Delete saved data</strong> to remove the draft from this browser.
					</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">What can I download?</dt>
					<dd class="mt-1">
						Download PDF for a document you can share or print, or select <strong>More &gt; Download Typst</strong> for
						the editable <code>.typ</code> source.
					</dd>
				</div>
			</dl>
		</div>

		<nav aria-label="Related links" class="flex flex-wrap gap-x-6 gap-y-3 border-t border-gray-200 pt-6">
			<a href="/student-project-report/" class={linkClass}>Student project report guide and example</a>
			<a href="https://www.toolsmith.online/" target="_blank" rel="noopener noreferrer" class={linkClass}
				>More free tools</a
			>
		</nav>
	</div>
</section>
