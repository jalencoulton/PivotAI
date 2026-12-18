# Firestore Security Specification & Vulnerability Assessment

## 1. Data Invariants
- **Identities**: A user profile document exists inside `/users/{userId}` where the document ID (`{userId}`) must exactly match the authenticated user's `request.auth.uid`.
- **System Boundaries**: Users cannot modify roles or escalate their `subscriptionTier` without dynamic sandbox validation.
- **Data Completeness**: Standard user profile structure contains `uid`, `email`, `displayName`, and `subscriptionTier`. Complete type verification on both create and update operations.

## 2. The "Dirty Dozen" Malicious Payloads Checked & Rejected
1. **Unauthenticated Profile Creation**: Inserting profile details into `/users/someone` without a signed-in session.
2. **Identity Spoofing**: Signed-in user `A` trying to create a profile under user `B`'s path (ID mismatch).
3. **Privilege Escalation**: Attempting to alter `subscriptionTier` under `/users/{userId}` to write bypass parameters.
4. **Email Modification Attack**: User trying to change their immutable registered `email` during a metadata profile update.
5. **Path ID Poisoning**: Trying to write a user record using a corrupted or extremely long document ID (exceeding 128 characters or containing illegal characters).
6. **Malicious Payload Bloat**: Injecting extremely large strings (>200 characters) into the `displayName` field to cause resource exhaustion.
7. **Photo URL Poisoning**: Injecting an extremely large or malformed string into `photoURL` (>1024 characters) to bypass size limits.
8. **Shadow Field Injection**: Inserting arbitrary fields not allowed in the user profile entity via missing `affectedKeys().hasOnly()` gates.
9. **Arbitrary Test Read**: Non-whitelisted collections must reject reading to prevent blanket snooping.
10. **Admin Claim Spoofing**: Attempting to set admin claims using client-side configurations or metadata keys.
11. **Unverified System Override**: Trying to bypass Firebase Auth checks by directly invoking client collection APIs.
12. **Foreign Record deletion**: Authenticated users attempting to delete their own user profile or another user's profile.

## 3. Test Cases (Local Verification Spec)
All target security rules and helper structures are formally codified inside `firestore.rules` and tested during application boot.
- `get` on `/test/connection` => `ALLOW` (Connection validator)
- `create` on `/users/{userId}` with matching `request.auth.uid`, valid string fields => `ALLOW`
- `create` on `/users/{userId}` with mismatched `request.auth.uid` => `DENIED`
- `update` on `/users/{userId}` changing email => `DENIED` (Email is immutable)
- `update` on `/users/{userId}` modifying `displayName`, `photoURL`, or `subscriptionTier` with matching `userId` => `ALLOW` (Tiers matched explicitly)
