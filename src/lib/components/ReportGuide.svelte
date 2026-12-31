<script lang="ts">
	import { GuideSection } from 'smithui';
</script>

<div id="report-guide" class="[&_figure]:relative [&_figure]:max-w-sm">
	<GuideSection
		id="report-guide-title"
		title="How to make a project report"
		image={{
			src: '/sample-project-report.webp',
			alt: "Sample report page showing the seed library pilot's overview, scope, and results",
			width: 384,
			height: 497,
		}}
	>
		{#snippet steps()}
			<li>
				<strong>Choose a report type in Details.</strong> Use Final report for outcomes and lessons, Progress report for milestones
				and blockers, or Student report for methodology and discussion. Fill in the cover details.
			</li>
			<li>
				<strong>Write your summary and sections.</strong> Start with the executive summary or abstract. Replace the example
				prompts with your work, then add, reorder, or remove sections to suit the report.
			</li>
			<li>
				<strong>Check the preview and download.</strong> Choose an editorial, classic, or minimal style. Review the page breaks
				in Preview, then select Download PDF.
			</li>
		{/snippet}
		{#snippet caption()}
			<a href="/sample-project-report.webp" class="mb-2 block before:absolute before:inset-0">Open the sample image</a>
			Sample project report. The Neighborhood Seed Library example uses fictional data and the Editorial style.
		{/snippet}
		<h2>From outline to PDF in one editor</h2>
		<p>
			Each report type starts with a different outline. Typst handles the layout while you write, and the paginated
			preview shows how the PDF will look. ProjectSmith compiles the report on your device.
		</p>
		{#snippet faq()}
			<div>
				<dt>Is ProjectSmith free?</dt>
				<dd>Yes. The editor and both downloads are free to use without an account.</dd>
			</div>
			<div>
				<dt>Where is my draft saved?</dt>
				<dd>
					The editor saves to this browser’s local storage when available. Report text stays on your device. Use
					<strong>More &gt; Delete saved data</strong> to remove the draft from this browser.
				</dd>
			</div>
			<div>
				<dt>What can I download?</dt>
				<dd>
					Download PDF for a document you can share or print, or select <strong>More &gt; Download Typst</strong> for
					the editable <code>.typ</code> source.
				</dd>
			</div>
		{/snippet}
		{#snippet links()}
			<a href="/student-project-report/">Student project report guide and example</a>
			<a href="https://www.toolsmith.online/" target="_blank" rel="noopener noreferrer">More free tools</a>
		{/snippet}
	</GuideSection>
</div>
