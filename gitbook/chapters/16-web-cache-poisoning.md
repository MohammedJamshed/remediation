# Web Cache Poisoning

**Family:** Caching

Web cache poisoning happens when attacker-controlled input changes a cacheable response seen by other users.

## What to try

- Poison a cacheable page using an untrusted X-Forwarded-Host style header.
- Explain that if the cache key ignores the header but the response uses it, other users get poisoned content.
- Mention that shared caches increase blast radius.

## What changed in the safe code

- The safe code avoids reflecting untrusted headers into cacheable responses.
- Cache keys only use normalized trusted inputs.
- Sensitive responses are private or no-store.

## Vulnerable source

The page builds a cacheable asset URL from a user-controlled header.

```js
   app.get("/news", (req, res) => {
>>   const host = req.headers["x-forwarded-host"] || req.headers.host;
>>   res.set("Cache-Control", "public, max-age=600");
     res.send('<script src="https://' + host + '/promo.js"></script>');
   });
```

## Safe source

The safe response uses a trusted canonical host and avoids attacker-influenced cache entries.

```js
>> app.get("/news", (req, res) => {
>>   const host = "static.example.com";
>>   res.set("Cache-Control", "public, max-age=600");
     res.send('<script src="https://' + host + '/promo.js"></script>');
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Cache key | The request properties a cache uses to decide whether two responses are the same. |
| Normalize headers | Treating header variations consistently so attackers cannot create mismatched cache entries. |
| Shared cache | A cache used by many users, such as a CDN or reverse proxy. |

## Interview one-liner

In Web Cache Poisoning, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
