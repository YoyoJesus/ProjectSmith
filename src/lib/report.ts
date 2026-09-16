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

const sectionSets: Record<ReportKind, Array<[string, string]>> = {
	final: [
		[
			'Project overview',
			'Describe the project, the problem it addressed, and its intended outcome.'
		],
		['Objectives and scope', 'List the objectives, deliverables, and boundaries of the project.'],
		['Approach', 'Explain the process, methods, tools, and major decisions.'],
		['Results', 'Summarize completed work, outcomes, and measurable results.'],
		[
			'Challenges and lessons learned',
			'Document notable challenges, responses, and lessons for future work.'
		],
		['Recommendations and next steps', 'State recommended follow-up actions and ownership.']
	],
	progress: [
		['Progress overview', 'Summarize the current state of the project.'],
		['Completed this period', 'List the work completed during this reporting period.'],
		['Milestones and metrics', 'Record milestone status and important measures of progress.'],
		['Risks and blockers', 'Identify active risks, blockers, and mitigation plans.'],
		['Next period', 'Describe upcoming priorities, decisions, and deadlines.']
	],
	student: [
		['Introduction', 'Introduce the topic, context, and central project question.'],
		['Objectives', 'State the project goals and expected outcomes.'],
		['Methodology', 'Explain the methods, materials, and process used.'],
		['Results', 'Present the project output, observations, and findings.'],
		['Discussion', 'Interpret the results and discuss limitations.'],
		['Conclusion', 'Summarize the project and identify possible future work.']
	]
};

export function makeSections(kind: ReportKind): ReportSection[] {
	return sectionSets[kind].map(([title, content], index) => ({
		id: `${kind}-${index + 1}`,
		title,
		content
	}));
}

export function createReport(kind: ReportKind = 'final'): ProjectReport {
	return {
		title: kind === 'progress' ? 'Project Progress Report' : 'Project Report',
		subtitle: kind === 'student' ? 'Course or department' : 'A concise description of the report',
		projectName: 'Project name',
		author: 'Your name',
		organization: 'Organization',
		date: new Date().toISOString().slice(0, 10),
		status: kind === 'progress' ? 'In progress' : 'Final',
		reportKind: kind,
		style: 'editorial',
		accentColor: '315C4C',
		executiveSummary:
			'Summarize the project purpose, the work completed, the most important result, and the recommended next step.',
		sections: makeSections(kind)
	};
}

export function cloneReport(report: ProjectReport): ProjectReport {
	return { ...report, sections: report.sections.map((section) => ({ ...section })) };
}
