# HTTP Host Header Attacks

**Family:** HTTP Layer

Host header attacks happen when the app trusts the Host header for security decisions or generated links.

## What to try

- Send a fake Host header and watch generated absolute links use it.
- Explain how password reset abuse or cache issues can follow from trusting Host.
- Mention that proxy and app should both enforce an allowlist.

## What changed in the safe code

- The safe code uses a fixed canonical host for sensitive links.
- Unexpected Host values are rejected.
- Proxy configuration should also restrict allowed server names.

## Vulnerable source

The app builds security-sensitive links from the request Host header.

```js
   app.post("/forgot-password", (req, res) => {
>>   const resetUrl = "https://" + req.headers.host + "/reset?token=" + issueResetToken(req.body.email);
     sendResetEmail(req.body.email, resetUrl);
     res.send("email sent");
   });
```

## Safe source

The safe flow uses a configured trusted host, not the incoming header.

```js
>> app.post("/forgot-password", (req, res) => {
>>   requireAllowedHost(req.headers.host, ["app.example.com"]);
>>   const resetUrl = "https://app.example.com/reset?token=" + issueResetToken(req.body.email);
     sendResetEmail(req.body.email, resetUrl);
     res.send("email sent");
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Canonical host | The one official hostname the application should trust. |
| Password reset poisoning | Generating a reset link with an attacker-controlled host. |
| Reverse proxy | An edge server that forwards traffic to the app and should enforce trusted hosts. |

## Interview one-liner

In HTTP Host Header Attacks, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
