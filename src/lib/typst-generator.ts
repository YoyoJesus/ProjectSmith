import type { ProjectReport, ReportKind, ReportSection, ReportStyle } from './report';

/**
 * Wraps a value as a Typst string literal. The result is only valid in code
 * position: in markup position Typst renders the quotation marks themselves, so
 * every interpolation below goes through `codeText` or a `#let` binding.
 */
export function typstString(value: string): string {
	return `"${value
		.replace(/\\/g, '\\\\')
		.replace(/"/g, '\\"')
		.replace(/\r/g, '\\r')
		.replace(/\n/g, '\\n')
		.replace(/\t/g, '\\t')}"`;
}

/** Renders user text inside a markup block without leaking the quotation marks. */
function codeText(value: string): string {
	return `#(${typstString(value)})`;
}

function safeColor(value: string): string {
	return /^[0-9a-f]{6}$/i.test(value) ? value : '315C4C';
}

/** Turns an ISO date from the date input into prose, leaving anything else alone. */
export function displayDate(value: string): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
	if (!match) return value;
	const [, year, month, day] = match;
	const date = new Date(Number(year), Number(month) - 1, Number(day));
	if (Number.isNaN(date.getTime())) return value;
	const months = [
		'January',
		'February',
		'March',
		'April',
		'May',
		'June',
		'July',
		'August',
		'September',
		'October',
		'November',
		'December',
	];
	return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/** Academic reports call it an abstract; the other kinds lead with an executive summary. */
export function summaryLabel(kind: ReportKind): string {
	return kind === 'student' ? 'Abstract' : 'Executive summary';
}

interface StyleSettings {
	/** Only fonts bundled with the Typst WebAssembly compiler, so nothing is fetched at render time. */
	font: string;
	headingFont: string;
	/** Accent-coloured headings, or black for the more traditional variants. */
	accentHeadings: boolean;
	smallcapsHeadings: boolean;
	headerRule: boolean;
	leading: string;
}

function styleSettings(style: ReportStyle): StyleSettings {
	switch (style) {
		case 'classic':
			return {
				font: 'New Computer Modern',
				headingFont: 'New Computer Modern',
				accentHeadings: false,
				smallcapsHeadings: true,
				headerRule: true,
				leading: '0.65em',
			};
		case 'minimal':
			return {
				font: 'Libertinus Serif',
				headingFont: 'Libertinus Serif',
				accentHeadings: false,
				smallcapsHeadings: false,
				headerRule: false,
				leading: '0.6em',
			};
		default:
			return {
				font: 'Libertinus Serif',
				headingFont: 'Libertinus Serif',
				accentHeadings: true,
				smallcapsHeadings: false,
				headerRule: true,
				leading: '0.62em',
			};
	}
}

function contentBlocks(content: string): string {
	const lines = content.trim().split(/\r?\n/);
	const output: string[] = [];
	let paragraph: string[] = [];
	let items: string[] = [];

	const flushParagraph = () => {
		if (paragraph.length) {
			output.push(`#par[${codeText(paragraph.join(' '))}]`);
			paragraph = [];
		}
	};

	// One `list` element per run of bullets, so the show rule that spaces lists
	// apart from body text has something to match. Loose `list.item` calls do not
	// form a list element.
	const flushList = () => {
		if (items.length) {
			output.push(`#list(${items.map((item) => `[${codeText(item)}]`).join(', ')})`);
			items = [];
		}
	};

	for (const line of lines) {
		const trimmed = line.trim();
		if (!trimmed) {
			flushParagraph();
			flushList();
		} else if (/^[-*]\s+/.test(trimmed)) {
			flushParagraph();
			items.push(trimmed.replace(/^[-*]\s+/, ''));
		} else {
			flushList();
			paragraph.push(trimmed);
		}
	}
	flushParagraph();
	flushList();
	// Blank lines, not single newlines: Typst reads a lone newline as a space and
	// collapses the spacing between the blocks it separates.
	return output.join('\n\n');
}

function sectionBlock(section: ReportSection): string {
	if (!section.title.trim() && !section.content.trim()) return '';
	return `
#heading(level: 1)[${codeText(section.title || 'Untitled section')}]

${contentBlocks(section.content)}`;
}

export function generateTypst(report: ProjectReport): string {
	const accent = safeColor(report.accentColor);
	const style = styleSettings(report.style);
	const activeSections = report.sections.filter((section) => section.title.trim() || section.content.trim());
	// A contents page earns its space only once there are enough sections to navigate.
	const showContents = activeSections.length >= 3 && report.style !== 'minimal';
	const headingColor = style.accentHeadings ? 'accent' : 'ink';
	const headingBody = style.smallcapsHeadings ? '#smallcaps(it.body)' : '#it.body';

	return `#let accent = rgb("${accent}")
#let ink = rgb("1A1A1A")
#let muted = rgb("5A605C")

#let doc-title = ${typstString(report.title)}
#let doc-subtitle = ${typstString(report.subtitle)}
#let project-name = ${typstString(report.projectName)}
#let doc-author = ${typstString(report.author)}
#let doc-organization = ${typstString(report.organization)}
#let doc-date = ${typstString(displayDate(report.date))}
#let doc-status = ${typstString(report.status)}

#set document(title: doc-title, author: doc-author)
#set text(font: ${typstString(style.font)}, size: 11pt, fill: ink, lang: "en")
#set par(justify: true, leading: ${style.leading}, spacing: 1.05em)
#set page(paper: "us-letter", margin: (top: 1in, bottom: 1in, left: 0.95in, right: 0.95in))

#align(center)[
  #v(1.6in)
  #if doc-status != "" [
    #text(size: 9pt, weight: "bold", fill: accent, tracking: 0.18em)[#upper(doc-status) REPORT]
    #v(0.55in)
  ]
  #text(font: ${typstString(style.headingFont)}, size: 26pt, weight: "bold")[#doc-title]
  #v(0.16in)
  #line(length: 32%, stroke: 0.9pt + accent)
  #if doc-subtitle != "" [
    #v(0.16in)
    #text(size: 13pt, fill: muted, style: "italic")[#doc-subtitle]
  ]
  #if project-name != "" [
    #v(0.5in)
    #text(size: 15pt)[#project-name]
  ]
]
#v(1fr)
#align(center)[
  #grid(
    columns: (auto, auto),
    column-gutter: 0.4in,
    row-gutter: 0.62em,
    align: (right, left),
    ..(
      ("Prepared by", doc-author),
      ("Organization", doc-organization),
      ("Date", doc-date),
      ("Status", doc-status),
    ).filter(row => row.at(1) != "").map(row => (
      text(9pt, fill: muted)[#row.at(0)],
      text(11pt)[#row.at(1)],
    )).flatten()
  )
  #v(0.7in)
]

#pagebreak()

#set page(
  header: context {
    if counter(page).get().first() > 1 {
      set text(size: 8.5pt, fill: muted)
      grid(columns: (1fr, auto), project-name, doc-title)
      ${style.headerRule ? 'v(-0.6em)\n      line(length: 100%, stroke: 0.4pt + muted.lighten(40%))' : ''}
    }
  },
  footer: context {
    set text(size: 9pt, fill: muted)
    align(center)[#counter(page).display("1")]
  },
)
#counter(page).update(1)

#set heading(numbering: "1.")
#show heading.where(level: 1): it => block(above: 1.6em, below: 0.85em)[
  #set text(font: ${typstString(style.headingFont)}, size: 13pt, weight: "bold", fill: ${headingColor})
  #if it.numbering != none [#counter(heading).display(it.numbering)#h(0.6em)]
  ${headingBody}
]
#show heading.where(level: 2): it => block(above: 1.2em, below: 0.6em)[
  #set text(font: ${typstString(style.headingFont)}, size: 11.5pt, weight: "bold", fill: ink)
  #if it.numbering != none [#counter(heading).display(it.numbering)#h(0.5em)]
  ${headingBody}
]
#set list(indent: 0.6em, body-indent: 0.45em, spacing: 0.45em)
#show list: it => block(above: 1.35em, below: 1.35em)[#it]

#heading(level: 1, numbering: none, outlined: false)[${codeText(summaryLabel(report.reportKind))}]
#block(inset: (left: 0.35in, right: 0.35in))[
  #set text(size: 10pt)
  ${contentBlocks(report.executiveSummary)}
]
${
	showContents
		? `
#v(0.5em)
#heading(level: 1, numbering: none, outlined: false)[Contents]
#outline(title: none, depth: 2)

#pagebreak()`
		: '\n#v(0.6em)'
}
${activeSections.map(sectionBlock).join('\n')}
`;
}
