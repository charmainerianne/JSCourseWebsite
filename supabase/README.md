# Supabase signup, email sign-in, and recovery

Use the same Supabase project configured in `js/config/appConfig.js`.

1. Apply `migrations/20261128000000_login_usernames.sql` to reserve unique usernames at signup. Log in with email and password directly through Supabase Auth.
2. In Authentication > Email Templates > Reset password, use `templates/recovery.html` for the message body. The `{{ .Token }}` variable provides the code.
3. Configure email delivery for the intended users and allow the website under Authentication > URL Configuration.
4. In Authentication > Sign In / Providers > Email, turn off **Confirm email** for immediate signup. The matching local setting is in `config.toml`.

New accounts choose a username at signup. Password recovery uses the email code and a new password. Google users and older accounts can choose a username in Profile after signing in.

For **Edit profile** photo uploads, apply `migrations/20261128010000_profile_avatars.sql`. It creates a private avatar bucket with per-account read, upload, and delete policies. Google profile photos and display-name edits work without this storage migration.

If profile or completed lessons return Supabase error `42501` after login, apply `migrations/20261128020000_learner_progress_access.sql`. It assumes the two course tables already exist and grants signed-in learners access to their own rows.
