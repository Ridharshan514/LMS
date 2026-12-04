# Security Policy

## Portfolio Sanitization Scope

This repository is a sanitized public portfolio showcase of a live production application. To protect active users and business operations:

- Production `.env` files, API keys, Supabase project identifiers, and service role keys are excluded.
- Production database migrations, Row-Level Security (RLS) SQL policies, and serverless Edge Functions are intentionally omitted to prevent white-box reconnaissance against the live service.
- All user profiles, coordinator details, fee tiers, and sample records in this repository are synthetic placeholders.

## Reporting a Security Issue

If you identify any accidental exposure of sensitive information or a security concern in this repository, please contact the repository owner privately via GitHub rather than opening a public issue.
