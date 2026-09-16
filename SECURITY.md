# Security Policy

## Supported versions

Security fixes are applied to the latest code on `main` and the current production deployment. Older commits, forks, and
unmaintained deployments are not supported.

## Reporting a vulnerability

Please report vulnerabilities privately using
[GitHub's security-advisory form](https://github.com/YoyoJesus/ProjectSmith/security/advisories/new). Do not open a
public issue for a vulnerability that could expose user data or deployment infrastructure.

Include, when possible:

- A clear description of the vulnerability and its impact.
- Reproduction steps or a minimal proof of concept.
- Affected routes, files, browser versions, or deployments.
- Any suggested remediation.

Use synthetic data. Never attach real project material or other personal information.

The maintainer will aim to acknowledge a report within seven days, investigate it, and coordinate disclosure after a fix
is available. Please allow a reasonable remediation period before public disclosure.

## Security boundaries

- ProjectSmith is a static, browser-only application. It has no server runtime, no database, and no API credentials.
- Report content must never leave the browser. Any change that adds a network call carrying report text is a security
  issue.
- Report content is untrusted input to the Typst compiler and must be escaped before it reaches generated source.
- Browser storage is convenience storage, not a secure vault. Do not store secrets in it.
