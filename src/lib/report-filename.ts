export function reportFilename(projectName: string, extension: 'pdf' | 'typ'): string {
	// Keep combining marks with their letters or digits, but never start a word with one.
	const words = projectName
		.toLowerCase()
		.normalize('NFC')
		.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu);
	return `${words?.join('-') ?? 'project'}-report.${extension}`;
}
