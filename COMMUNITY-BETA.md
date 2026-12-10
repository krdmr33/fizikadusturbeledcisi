# Atlas Community — private, same-site beta (not live)

## Closed messaging release

The gateway supports an optional `ATLAS_COMMUNITY_LIVE=1` mode for the existing approved-account allowlist. Access requires a verified site session and a separate, one-time Community invitation. The resulting Community cookie is scoped to the Community route and bound to the signed-in Google account. The private service receives only its own session token. The demo remains the default mode.

Before enabling the mode for actual participants, verify the isolated D1 service, participant consent for AI review, and the approved moderator and founder accounts. Keep `workers_dev` and `preview_urls` disabled on the private service. For this release the browser refreshes messages over HTTP and does not require a public WebSocket. Turn off `ATLAS_COMMUNITY_LIVE` to return approved accounts to the demo.

The original PhysAtlas URL and normal navigation stay unchanged. Once explicitly enabled, an allowlisted user sees an Atlas Community button inside the existing signed-in account panel. It opens a same-origin full-screen dialog, with no new hostname and no address-bar navigation. Unapproved visitors receive no button and the gateway denies direct access. The repository is public: the path and code are not secrets.

## Before enabling (adult Cloudflare account administrator)

1. Keep the separate Community source package private. Its worker has no public workers.dev or preview hostname. Create a **new** D1 database named atlas-community-private-beta, never the existing physatlas-progress database. Set the actual database ID in its wrangler configuration, apply the three migrations to the new database, and provision only the agreed test pseudonyms and one-time invitations. Do not transfer local test messages or publish codes.
2. Deploy the separate worker with public endpoints disabled. Add a service binding named ATLAS_COMMUNITY to the existing physatlas worker, targeting atlas-community-private-beta. The checked-in beta branch config now declares this service binding, but includes no access list or activation secret. Verify the binding in the resulting deployed Worker. Both beta switches must remain disabled until the closed-beta checks pass. Do not remove or replace the existing AI or progress bindings.
3. Store ATLAS_COMMUNITY_ALLOWLIST as a secret JSON array containing only approved, verified Google account emails (at most 10). Respect participant consent; never put personal emails in Git. Set ATLAS_COMMUNITY_BETA=1 only after the gateway and moderation tests pass, and set the private service's ATLAS_ENABLE_BETA=1 only for the closed test. Do not make a public signup route.
4. The branch Preview is deliberately guest-only: its separate Wrangler previews block disables Community, with no database, AI, rate limiter, service binding or OAuth credentials imported from production. Smoke-test normal static pages there; login and Community access remain unavailable. Test login, logout, friend role permissions, moderation, reporting and blocking in a separate protected test environment with separate test resources and approved accounts before using the approved production deployment process. The gateway requires a current signed-in site session AND the separate Community account session; first-time Community access requires a one-time code.
5. Disable access any time by setting ATLAS_COMMUNITY_BETA=0 or removing the allowlist entry. Deleting the community session does not sign the user out of the main site.
6. No DM, file uploads, image uploads, or public registration. Local filter is not full AI moderation. Cloud websocket and automatic announcement publishing are not yet enabled; HTTP polling is the closed-beta fallback. Existing community and Google session lifetimes remain independent. Do not enable public use until adult oversight, moderation, privacy and abuse handling are in place.

Test: node --test tests/community-gateway.test.mjs. These are local integration tests; Cloudflare bindings and deployment must still be verified by the administrator. The branch does not deploy production and does not change the main website's DNS.

Cloudflare Worker Previews require a previews block. Missing-binding warnings for the guest-only preview are expected; do not copy production database IDs, rate limiter IDs or secrets into it.

## Current release: single-tester, read-only interface preview

The gateway now serves only the static interface from the private service and synthetic, clearly marked demonstration API responses. All POST and other mutations are rejected before reaching the private service. There is no real Community login, account provisioning, messaging or D1 access through this gateway. Keep the real chat disabled and do not generate invitations. For this test set only the adult-approved tester's verified Google email as the secret allowlist, enable the existing private service for static assets (no routes), and require AI fail-closed on that service. Access can be revoked immediately using the existing main beta flag. A separate reviewed release is required for live chat, after moderation and adult oversight are ready.

## Browser-only room simulation

The approved tester can type local demonstration messages in the five non-announcement rooms per language. Messages exist only in the JavaScript memory of that opened interface and disappear on closing or reloading it. The static app is adapted only for the demo; all browser mutations are intercepted, and server-side POST/mutations remain denied. The official announcements room remains read-only. No participant, database access, real messaging or invitations are enabled. The main Wrangler config preserves dashboard-configured runtime flags across deployments; previews remain disabled.

## Instant local message controls

The approved test interface now renders a demo message immediately when Send is pressed, without waiting for a network refresh. The browser can also test replies, threads, emoji reactions, editing, deleting its own demo messages, searching its own demo messages, and hiding a synthetic sample through the report control. These operations affect only that iframe's in-memory simulation. Searches and edit history are evaluated in the browser; no message body, search text, report or reaction is sent to the private Worker. Closing or reloading clears the simulation. All server mutations remain denied, the access allowlist is unchanged, and real chat and AI moderation are not enabled by this release.

## Embedded dialog send controls

The account dialog keeps native form submission disabled by its iframe sandbox. The preview's authorized local message forms now invoke their in-memory handlers on Send clicks and the main Enter shortcut, without modifying the sandbox or permitting network form submissions. The synthetic sample's timestamp is calculated during the request instead of Worker module startup. Regression tests cover both the blocked native-submit scenario and the unchanged server mutation denial.

## Atlas Orbital visual refresh

The allowlisted interface uses a responsive Orbital theme by default, with redesigned desktop and mobile navigation, rooms, messages, composer, profile, feed and dialogs. Previous color themes remain selectable. The gateway adds only presentation CSS and theme preferences to the existing private asset stream; its access checks, sandbox, server mutation denial and in-memory demo behavior remain unchanged.
