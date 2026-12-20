# NORTRIVE Security Assessment
The GitHub Pages UI is not a scanner. Deploy a separate authenticated API and isolated worker before enabling scans.

## Release gates
- Google OAuth with server-side identity validation and explicit administrator role.
- Verify domain control using a random DNS TXT challenge; recheck before each assessment.
- Enforce per-account quotas, CAPTCHA, and explicit assessment consent.
- Reject private, loopback, link-local and reserved addresses; enforce network-level egress restrictions and revalidate redirects and DNS resolution.
- Start with TLS and HTTP security-header observations. Use ZAP passive analysis and reviewed Nuclei templates only for authorized scopes; no exploit, fuzzing or intrusive templates in the public service.
- Store requests and evidence in PostgreSQL with per-user access controls, retention and audit logs.
- Report coverage, limitations and findings; never claim absence of vulnerabilities or generate arbitrary scores.
- Keep credentials out of GitHub Pages and public repositories.
- Test in an isolated lab before production deployment.

No production hosting or scanner credentials are configured by this document.
