# CORS Misconfiguration

**Family:** Browser Security

CORS becomes dangerous when the server trusts any Origin, especially together with credentials.

## What to try

- Show that Access-Control-Allow-Origin reflects any attacker domain.
- Point out that credentials plus broad trust is especially dangerous.
- Explain that preflight handling should verify methods and headers too.

## What changed in the safe code

- The safe code only allows a fixed set of trusted origins.
- It never combines wildcard-style trust with credentials.
- Preflight behavior is explicit and consistent.

## Vulnerable source

This middleware trusts whatever Origin arrives and enables credentials.

```js
   app.use((req, res, next) => {
>>   res.set("Access-Control-Allow-Origin", req.headers.origin || "*");
>>   res.set("Access-Control-Allow-Credentials", "true");
     next();
   });
```

## Safe source

The safe middleware checks the Origin against a trusted set before sending CORS headers.

```js
>> app.use((req, res, next) => {
>>   const trusted = new Set(["https://app.example.com"]);
     if (trusted.has(req.headers.origin)) {
>>     res.set("Access-Control-Allow-Origin", req.headers.origin);
>>     res.set("Access-Control-Allow-Credentials", "true");
     }
     next();
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Origin header | The browser header that identifies the site making the cross-origin request. |
| Preflight | The browser's permission-check request sent before some cross-origin requests. |
| Credentials | Cookies, HTTP auth, or client certificates sent with a request. |

## Interview one-liner

In CORS Misconfiguration, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
