import { REPORT_STORAGE_KEY } from './report-store';

export const FOOTER_STORAGE_KEY = 'footerCollapsed';
export const STAR_PROMPT_STORAGE_KEY = 'starPromptShown';

export const OWNED_LOCAL_STORAGE_KEYS = [REPORT_STORAGE_KEY, FOOTER_STORAGE_KEY, STAR_PROMPT_STORAGE_KEY] as const;
