# PhysAtlas Google sign-in (V36)
The account UI remains usable in guest mode until the adult administrator configures OAuth. No passwords are collected. The app requests only OpenID, email and profile; no Gmail access. The Worker exchanges the code directly with Google (state + PKCE), fetches verified userinfo, discards tokens, and uses an encrypted seven-day, HttpOnly, Secure, SameSite=Lax session cookie.
1. In Google Cloud Console, configure Google Auth Platform for your site, with the appropriate audience and privacy policy; create a Web application OAuth client.
2. Add authorized redirect URI exactly: https://physatlasphysics.com/api/account/callback
3. In Cloudflare Worker `physatlas`, set encrypted secrets GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and ATLAS_SESSION_SECRET (random 32+ characters; generate locally, never commit or send in chat).
4. Verify /api/account/me returns configured:true without a profile when signed out. Test a consenting test account, logout, error paths and mobile layout. Publish OAuth only when the privacy information and consent screen are accurate.
5. Notes, favorites, streak and AI chats remain local at this stage; there is no server database or cross-device sync. Do not claim sync or persistent account data until a separate consent-aware storage feature is enabled. Logout removes the local session cookie.
