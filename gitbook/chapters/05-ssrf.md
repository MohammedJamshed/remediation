# SSRF

**Family:** Network

Server-side request forgery tricks the server into fetching attacker-chosen URLs, including internal ones.

## What to try

- Try internal destinations like 127.0.0.1 or cloud metadata endpoints.
- Explain that the backend can often reach places a browser cannot.
- Mention egress filtering as the network backstop.

## What changed in the safe code

- The safe code parses and validates the URL first.
- Internal IP ranges and metadata addresses are blocked.
- Only known external domains are allowed.

## Vulnerable source

The backend fetches whatever URL the user submits.

```js
   app.get("/preview", async (req, res) => {
>>   const response = await fetch(req.query.url);
     res.type("text/plain").send(await response.text());
   });
```

## Safe source

The safe version validates scheme, host, and destination network before fetching.

```js
>> app.get("/preview", async (req, res) => {
>>   const target = new URL(req.query.url);
>>   ensureAllowedScheme(target.protocol);
>>   ensureNotInternalAddress(target.hostname);
     ensureAllowlistedDomain(target.hostname, ["api.example.com", "news.example.org"]);
     const response = await fetch(target.toString());
     res.type("text/plain").send(await response.text());
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Metadata service | A cloud endpoint that can expose instance credentials if reached internally. |
| Egress filtering | Network rules that limit where a server may connect out to. |
| Allowlisted domain | A pre-approved external domain the app is allowed to call. |

## Interview one-liner

In SSRF, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
