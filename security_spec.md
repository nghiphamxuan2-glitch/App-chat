# Security Specification for Aetheria

## 1. Data Invariants
- A `UserProfile` must be owned by the authenticated user (`uid` matches `userId`).
- A `Character` can only be created by the authenticated user.
- A `ChatSession` must belong to the authenticated user.
- A `Message` can only be added to a `ChatSession` owned by the user.
- Users cannot modify `balance` directly (except for initial setup or admin actions - but here we'll allow it for demo simplicity, or restrict if we want a "game" feel). Actually, for this app, users manage their own balance through actions, so we'll allow it but validate its type.
- Timestamps must be system-provided where applicable or validated.

## 2. The "Dirty Dozen" Payloads (Deny List)
1.  **Identity Spoofing**: User A trying to update `users/UserB`.
2.  **Role Escalation**: User trying to set `settings.aiModel` to something forbidden (if restricted).
3.  **Shadow Update**: Adding a `isVerified: true` field to a character profile.
4.  **Orphaned Message**: Creating a message in a session that doesn't exist.
5.  **Timestamp Manipulation**: Setting `createdAt` of a message to the future.
6.  **Resource Poisoning**: Document ID with 2KB of junk characters.
7.  **Unauthorized List**: Trying to list ALL characters from all users.
8.  **Balance Injection**: Trying to set balance to `NaN` or a massive string.
9.  **Hidden Fields**: Trying to overwrite an immutable field like `ownerId`.
10. **Session Hijacking**: User B trying to read User A's `chat_sessions`.
11. **Type Poisoning**: Sending an object where a string is expected for `content`.
12. **Character Stealing**: User B trying to delete User A's custom character.

## 3. Test Runner Concept (firestore.rules.test.ts)
We would verify:
- `get(/users/otherUser)` -> PERMISSION_DENIED
- `create(/users/myUser/characters/char1, { ownerId: 'otherUser' })` -> PERMISSION_DENIED
- `update(/users/myUser, { ghostField: true })` -> PERMISSION_DENIED
- `create(/users/myUser/chat_sessions/s1/messages/m1, { timestamp: 9999999999999 })` -> PERMISSION_DENIED
