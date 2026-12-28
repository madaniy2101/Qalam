# Security Specification — Qalam Public Feedback (`comments`)

## 1. Data Invariants
1. Every document in `/comments/{commentId}` MUST have a valid ID matching `^[a-zA-Z0-9_\-]+$` with length `1..128`.
2. Every comment contains ONLY the exact fields `author`, `text`, and `createdAt` (no PII such as email/phone, no `role`/`isAdmin`/`verified` shadow fields).
3. `author` MUST be a string of length `2..50` containing at least one non-whitespace character.
4. `text` MUST be a string of length `3..500` containing at least one non-whitespace character.
5. `createdAt` MUST equal `request.time` (server timestamp only — forged client timestamps are rejected).
6. Comments are immutable after creation (`allow update: if false`).
7. Deletion is strictly restricted to the verified owner account (`request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'rafiqovasror3859@gmail.com'`).
8. All other Firestore paths are denied by default.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Ghost Field (`isAdmin`)**: `{ "author": "Ali", "text": "Zo'r dastur", "createdAt": "<SERVER>", "isAdmin": true }`
2. **Ghost Field (`email` PII)**: `{ "author": "Ali", "text": "Zo'r dastur", "createdAt": "<SERVER>", "email": "ali@example.com" }`
3. **Missing `author`**: `{ "text": "Zo'r dastur", "createdAt": "<SERVER>" }`
4. **Missing `text`**: `{ "author": "Ali", "createdAt": "<SERVER>" }`
5. **Empty / whitespace `author`**: `{ "author": "   ", "text": "Zo'r dastur", "createdAt": "<SERVER>" }`
6. **Oversized `author` (>50 chars)**: `{ "author": "A... (51 chars)", "text": "Zo'r dastur", "createdAt": "<SERVER>" }`
7. **Oversized `text` (>500 chars)**: `{ "author": "Ali", "text": "B... (501 chars)", "createdAt": "<SERVER>" }`
8. **Too short `text` (<3 chars)**: `{ "author": "Ali", "text": "ok", "createdAt": "<SERVER>" }`
9. **Forged past `createdAt`**: `{ "author": "Ali", "text": "Zo'r dastur", "createdAt": "2020-01-01T00:00:00Z" }`
10. **Non-string `text`**: `{ "author": "Ali", "text": 12345, "createdAt": "<SERVER>" }`
11. **Unauthenticated/Non-admin delete**: `DELETE /comments/cmt123` as anonymous or `other@example.com`
12. **Unverified email spoofing delete**: `DELETE /comments/cmt123` with `email: "rafiqovasror3859@gmail.com"` and `email_verified: false`
