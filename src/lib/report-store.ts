import { sanitizeReport, type ProjectReport } from './report';

// Versioned so a future shape change can migrate drafts saved under this key.
export const REPORT_STORAGE_KEY = 'projectsmith-report-v1';

export function loadReport(storage: Pick<Storage, 'getItem'> | undefined): ProjectReport {
	try {
		const raw = storage?.getItem(REPORT_STORAGE_KEY);
		return sanitizeReport(raw ? JSON.parse(raw) : null);
	} catch {
		return sanitizeReport(null);
	}
}

export function saveReport(storage: Pick<Storage, 'setItem'> | undefined, report: ProjectReport): boolean {
	try {
		if (!storage) return false;
		storage.setItem(REPORT_STORAGE_KEY, JSON.stringify(report));
		return true;
	} catch {
		// Storage may be blocked or full; the editor keeps working for this page load,
		// but the caller needs to know the draft was not saved.
		return false;
	}
}
