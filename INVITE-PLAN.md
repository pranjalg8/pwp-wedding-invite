# Invitation rebuild

Serve next/ from the pwp-wedding-invite GitHub Pages project. Keep all asset references relative. The cover runs without a backend. Review each new section before adding the next.

Use the sibling core-services repository for server work. Its current share service is view-only. For code-free replies, add a dedicated write-only guest route there before enabling submission. Validate schedule, attendance and count on the server, limit requests and keep the planner review queue behind Cognito. Allow the Pages origin https://pranjalg8.github.io in CORS. Keep AWS credentials and privileged tokens out of the static site. Keep review comments separate from guest submissions.
