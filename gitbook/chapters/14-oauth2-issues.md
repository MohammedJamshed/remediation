# OAuth 2.0 Issues

**Family:** Identity

OAuth bugs often come from weak redirect URI checks, missing state validation, or weak token handling.

## What to try

- Show how an attacker-controlled redirect URI can steal the authorization code.
- Explain that missing state validation enables login CSRF-style attacks.
- Mention that tokens should travel only over HTTPS and expire quickly.

## What changed in the safe code

- The safe code checks redirect URIs against an allowlist.
- It validates the saved state value before exchanging the code.
- Tokens expire and refresh tokens rotate.

## Vulnerable source

The app trusts the redirect URI from the request and never verifies state.

```js
   app.get("/oauth/start", (req, res) => {
>>   const redirectUri = req.query.redirect_uri;
     const url = provider.authorizeUrl({ redirect_uri: redirectUri });
     res.redirect(url);
   });
>> 
   app.get("/oauth/callback", async (req, res) => {
     const token = await provider.exchangeCode(req.query.code);
     res.json(token);
   });
```

## Safe source

The safe flow uses an allowlist and verifies state before token exchange.

```js
>> app.get("/oauth/start", (req, res) => {
>>   const redirectUri = requireAllowedRedirect(req.query.redirect_uri);
     const state = createOauthState(req.session.id);
     res.redirect(provider.authorizeUrl({ redirect_uri: redirectUri, state }));
>> });
>> 
   app.get("/oauth/callback", async (req, res) => {
     verifyOauthState(req.session.id, req.query.state);
     const token = await provider.exchangeCode(req.query.code, { rotateRefreshToken: true });
     res.json(redactTokenMetadata(token));
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Redirect URI | The callback URL where the identity provider sends the user after login. |
| State parameter | A one-time value used to bind the OAuth response to the original login request. |
| Token rotation | Replacing refresh tokens after use so stolen old tokens stop working. |

## Interview one-liner

In OAuth 2.0 Issues, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
