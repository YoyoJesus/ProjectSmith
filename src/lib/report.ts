export type ReportKind = 'final' | 'progress' | 'student';
export type ReportStyle = 'editorial' | 'classic' | 'minimal';

export interface ReportSection {
	id: string;
	title: string;
	content: string;
}

export interface ProjectReport {
	title: string;
	subtitle: string;
	projectName: string;
	author: string;
	organization: string;
	date: string;
	status: string;
	reportKind: ReportKind;
	style: ReportStyle;
	accentColor: string;
	executiveSummary: string;
	sections: ReportSection[];
}

export const MAX_SECTIONS = 30;
export const DEFAULT_ACCENT = '315C4C';

const sectionSets: Record<ReportKind, Array<[string, string]>> = {
	final: [
		['Project overview', 'Describe the project, the problem it addressed, and its intended outcome.'],
		['Objectives and scope', 'List the objectives, deliverables, and boundaries of the project.'],
		['Approach', 'Explain the process, methods, tools, and major decisions.'],
		['Results', 'Summarize completed work, outcomes, and measurable results.'],
		['Challenges and lessons learned', 'Document notable challenges, responses, and lessons for future work.'],
		['Recommendations and next steps', 'State recommended follow-up actions and ownership.'],
	],
	progress: [
		['Progress overview', 'Summarize the current state of the project.'],
		['Completed this period', 'List the work completed during this reporting period.'],
		['Milestones and metrics', 'Record milestone status and important measures of progress.'],
		['Risks and blockers', 'Identify active risks, blockers, and mitigation plans.'],
		['Next period', 'Describe upcoming priorities, decisions, and deadlines.'],
	],
	student: [
		['Introduction', 'Introduce the topic, context, and central project question.'],
		['Objectives', 'State the project goals and expected outcomes.'],
		['Methodology', 'Explain the methods, materials, and process used.'],
		['Results', 'Present the project output, observations, and findings.'],
		['Discussion', 'Interpret the results and discuss limitations.'],
		['Conclusion', 'Summarize the project and identify possible future work.'],
	],
};

export function makeSections(kind: ReportKind): ReportSection[] {
	return sectionSets[kind].map(([title, content], index) => ({
		id: `${kind}-${index + 1}`,
		title,
		content,
	}));
}

/** Remove one section and return the neighboring section where editing can continue. */
export function removeReportSection(sections: ReportSection[], index: number): ReportSection | undefined {
	if (sections.length <= 1 || !Number.isInteger(index) || index < 0 || index >= sections.length) return;
	sections.splice(index, 1);
	return sections[Math.min(index, sections.length - 1)];
}

/** True when the sections are still the untouched defaults for this kind of report. */
export function sectionsAreTemplate(sections: ReportSection[], kind: ReportKind): boolean {
	const template = makeSections(kind);
	return (
		sections.length === template.length &&
		sections.every(
			(section, index) => section.title === template[index].title && section.content === template[index].content,
		)
	);
}

export function createReport(kind: ReportKind = 'final'): ProjectReport {
	const today = new Date();
	const date = [
		String(today.getFullYear()).padStart(4, '0'),
		String(today.getMonth() + 1).padStart(2, '0'),
		String(today.getDate()).padStart(2, '0'),
	].join('-');
	return {
		title: kind === 'progress' ? 'Project Progress Report' : 'Project Report',
		subtitle: kind === 'student' ? 'Course or department' : 'A concise description of the report',
		projectName: 'Project name',
		author: 'Your name',
		organization: 'Organization',
		date,
		status: kind === 'progress' ? 'In progress' : 'Final',
		reportKind: kind,
		style: 'editorial',
		accentColor: DEFAULT_ACCENT,
		executiveSummary:
			'Summarize the project purpose, the work completed, the most important result, and the recommended next step.',
		sections: makeSections(kind),
	};
}

const reportKinds: readonly ReportKind[] = ['final', 'progress', 'student'];
const reportStyles: readonly ReportStyle[] = ['editorial', 'classic', 'minimal'];

function text(value: unknown, fallback: string, max: number): string {
	return typeof value === 'string' ? value.slice(0, max) : fallback;
}

/** Rebuilds a report from untrusted saved data, keeping valid fields and falling back for the rest. */
export function sanitizeReport(value: unknown): ProjectReport {
	if (!value || typeof value !== 'object') return createReport();
	const input = value as Record<string, unknown>;
	const kind = reportKinds.includes(input.reportKind as ReportKind) ? (input.reportKind as ReportKind) : 'final';
	const base = createReport(kind);
	const sections = Array.isArray(input.sections)
		? input.sections
				.filter((section): section is Record<string, unknown> => !!section && typeof section === 'object')
				.slice(0, MAX_SECTIONS)
				.map((section, index) => ({
					id: text(section.id, '', 100) || `saved-${index + 1}`,
					title: text(section.title, '', 120),
					content: text(section.content, '', 8000),
				}))
		: [];

	return {
		title: text(input.title, base.title, 100),
		subtitle: text(input.subtitle, base.subtitle, 180),
		projectName: text(input.projectName, base.projectName, 120),
		author: text(input.author, base.author, 100),
		organization: text(input.organization, base.organization, 120),
		date: text(input.date, base.date, 40),
		status: text(input.status, base.status, 50),
		reportKind: kind,
		style: reportStyles.includes(input.style as ReportStyle) ? (input.style as ReportStyle) : base.style,
		accentColor:
			typeof input.accentColor === 'string' && /^[0-9a-f]{6}$/i.test(input.accentColor)
				? input.accentColor
				: base.accentColor,
		executiveSummary: text(input.executiveSummary, base.executiveSummary, 3000),
		sections: sections.length > 0 ? sections : base.sections,
	};
}
