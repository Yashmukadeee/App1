# Security Policy

## Supported Versions

Use this section to tell people about which versions of your project are
currently being supported with security updates.

| Version | Supported          |
| ------- | ------------------ |
| 5.1.x   | :white_check_mark: |
| 5.0.x   | :x:                |
| 4.0.x   | :white_check_mark: |
| < 4.0   | :x:                |

## Reporting a Vulnerability

Use this section to tell people how to report a vulnerability.

Tell them where to go, how often they can expect to get an update on a
reported vulnerability, what to expect if the vulnerability is accepted or
declined, etc.



# Security Policy

## Reporting Security Vulnerabilities

If you discover a security vulnerability in Carevora,
please report it privately to the project owner.

Do not disclose vulnerabilities publicly through GitHub Issues
or Pull Requests.

## Sensitive Information

Never commit the following into this repository:

- Passwords
- JWT secrets or private keys
- Database credentials
- API keys
- Firebase service account credentials
- Customer personal information

## Development Security Rules

- Developers must work on separate branches.
- All code changes must be reviewed through Pull Requests.
- The main branch must be protected.
- Do not commit environment files (.env).
- Never share access tokens.

## Access Control

Repository access is granted only to authorized team members.
Access will be revoked when team members leave the project.
