---
name: Supabase DDL workflow
description: Supabase's connected REST access is suitable for data requests but not schema DDL in this project.
---

The Supabase connector can provide authenticated REST access to exposed tables and functions, but the connected REST route does not execute CREATE TABLE, RLS, enum, or storage-bucket DDL. Keep the complete idempotent SQL migration in the repository and apply it through Supabase's SQL editor when schema execution is needed.

**Why:** The connected project returned a secret-key requirement for the REST root instead of exposing a database migration endpoint, so trying to provision schema through REST is not reliable.

**How to apply:** Use the checked-in Supabase migration as the source of truth; use the connector for runtime data operations after the tables and policies exist.