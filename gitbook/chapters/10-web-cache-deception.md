# Web Cache Deception

**Family:** Caching

Web cache deception tricks intermediaries into storing dynamic private content as if it were static.

## What to try

- Request a dynamic page with a fake static suffix like /account.css.
- Explain how inconsistent routing can still serve private HTML under a cacheable-looking path.
- Mention that sensitive pages should return no-store.

## What changed in the safe code

- The safe route marks account pages as no-store and private.
- Static and dynamic paths are separated clearly.
- A fake file extension no longer changes caching behavior.

## Vulnerable source

This route serves private data even when the URL looks like a static asset.

```js
>> app.get("/profile/*", (req, res) => {
>>   res.send(renderPrivateProfile(req.user));
   });
```

## Safe source

The safe route always marks private content non-cacheable and keeps paths consistent.

```js
   app.get("/account/profile", (req, res) => {
>>   res.set("Cache-Control", "no-store, private");
     res.send(renderPrivateProfile(req.user));
   });
>> 
   app.use("/static", express.static("public"));
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Cache-Control | HTTP headers that tell browsers and proxies whether a response may be cached. |
| Dynamic route | A path that serves user-specific or changing application data. |
| Static path | A route meant for public assets like CSS or images. |

## Interview one-liner

In Web Cache Deception, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
