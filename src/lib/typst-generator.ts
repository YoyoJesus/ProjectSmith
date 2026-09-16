import type { ProjectReport, ReportSection, ReportStyle } from './report';

export function typstString(value: string): string {
	return `"${value
		.replace(/\\/g, '\\\\')
		.replace(/"/g, '\\"')
		.replace(/\r/g, '\\r')
		.replace(/\n/g, '\\n')
		.replace(/\t/g, '\\t')}"`;
}

function safeColor(value: string): string {
	return /^[0-9a-f]{6}$/i.test(value) ? value : '315C4C';
}

function contentBlocks(content: string): string {
	const lines = content.trim().split(/\r?\n/);
	const output: string[] = [];
	let paragraph: string[] = [];

	const flushParagraph = () => {
		if (paragraph.length) {
			output.push(`#block[${typstString(paragraph.join(' '))}]`);
			paragraph = [];
		}
	};

	for (const line of lines) {
		const trimmed = line.trim();
		if (!trimmed) {
			flushParagraph();
		} else if (/^[-*]\s+/.test(trimmed)) {
			flushParagraph();
			output.push(`#list.item[${typstString(trimmed.replace(/^[-*]\s+/, ''))}]`);
		} else {
			paragraph.push(trimmed);
		}
	}
	flushParagraph();
	return output.join('\n');
}

function styleSettings(style: ReportStyle): { font: string; heading: string; rule: string } {
	switch (style) {
		case 'classic':
			return { font: 'Libertinus Serif', heading: 'Libertinus Serif', rule: '0.7pt' };
		case 'minimal':
			return { font: 'Arial', heading: 'Arial', rule: '0.4pt' };
		default:
			return { font: 'Libertinus Serif', heading: 'Arial', rule: '1.2pt' };
	}
}

function sectionBlock(section: ReportSection, index: number): string {
	if (!section.title.trim() && !section.content.trim()) return '';
	return `
#heading(level: 1)[${typstString(`${String(index + 1).padStart(2, '0')}  ${section.title || 'Untitled section'}`)}]
${contentBlocks(section.content)}`;
}

export function generateTypst(report: ProjectReport): string {
	const accent = safeColor(report.accentColor);
	const style = styleSettings(report.style);
	const activeSections = report.sections.filter(
		(section) => section.title.trim() || section.content.trim()
	);
	const metadata = [report.author, report.organization].filter(Boolean).join(' · ');

	return `#let accent = rgb("${accent}")
#set page(
  paper: "us-letter",
  margin: (top: 0.7in, bottom: 0.7in, left: 0.78in, right: 0.78in),
  numbering: "1",
  number-align: center + bottom,
  footer: context [
    #set text(size: 8pt, fill: rgb("66706B"))
    #if counter(page).get().first() > 1 [${typstString(report.projectName)}]
  ]
)
#set text(font: ${typstString(style.font)}, size: 10.5pt, fill: rgb("202622"), lang: "en")
#set par(justify: true, leading: 0.7em)
#set heading(numbering: none)
#show heading.where(level: 1): it => block(above: 1.45em, below: 0.65em)[
  #set text(font: ${typstString(style.heading)}, size: 15pt, weight: "bold", fill: accent)
  #it.body
  #v(0.22em)
  #line(length: 100%, stroke: ${style.rule} + accent)
]
#show list: set list(indent: 1.1em, body-indent: 0.5em, spacing: 0.35em)

#block(height: 8.15in)[
  #v(0.6in)
  #rect(width: 0.7in, height: 0.08in, fill: accent, stroke: none)
  #v(0.6in)
  #text(font: ${typstString(style.heading)}, size: 34pt, weight: "bold", fill: accent)[${typstString(report.title)}]
  #v(0.28in)
  #text(size: 16pt, fill: rgb("4F5A54"))[${typstString(report.projectName)}]
  #v(0.16in)
  #text(size: 11pt, fill: rgb("69736E"))[${typstString(report.subtitle)}]
  #v(1fr)
  #grid(
    columns: (1fr, 1fr),
    gutter: 0.4in,
    [#text(8pt, weight: "bold", fill: accent)[PREPARED BY] #linebreak() ${typstString(metadata)}],
    [#text(8pt, weight: "bold", fill: accent)[DATE & STATUS] #linebreak() ${typstString(`${report.date} · ${report.status}`)}]
  )
  #v(0.35in)
]

#pagebreak()
#heading(level: 1)["Executive summary"]
${contentBlocks(report.executiveSummary)}
${activeSections.map(sectionBlock).join('\n')}
`;
}
