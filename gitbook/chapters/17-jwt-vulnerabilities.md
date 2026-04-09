# JWT Vulnerabilities

**Family:** Identity

JWT issues arise when the server trusts weak algorithms, ignores claims, or handles signing secrets poorly.

## What to try

- Show how a parser that trusts the token header can accept alg none style attacks.
- Explain why expired or wrong-audience tokens must be rejected.
- Mention that hard-coded secrets often leak through repos or logs.

## What changed in the safe code

- The safe code allows only strong explicit algorithms.
- Expiry and audience are verified.
- Secrets come from secure secret storage, not source code.

## Vulnerable source

The library is allowed to trust the algorithm from the token itself.

```js
>> const payload = jwt.verify(token, process.env.JWT_SECRET || "secret");
```

## Safe source

The safe verification pins the algorithm and validates important claims.

```js
>> const payload = jwt.verify(token, secretManager.get("jwt-signing-key"), {
>>   algorithms: ["RS256"],
>>   audience: "security-lab",
>>   issuer: "https://auth.example.com"
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| alg none | A JWT header value representing an unsigned token that should be rejected. |
| Audience claim | The intended recipient of the token. |
| Signing secret | The key used to sign or verify a JWT. |

## Interview one-liner

In JWT Vulnerabilities, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
