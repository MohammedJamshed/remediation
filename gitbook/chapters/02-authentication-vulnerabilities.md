# Authentication Vulnerabilities

**Family:** Identity

Authentication flaws show up when login, password, session, or logout behavior is weak.

## What to try

- Show repeated login attempts to discuss missing rate limits.
- Explain why weak passwords and no MFA lower the attack cost.
- Point out that logout only changes the UI if the session remains valid server side.

## What changed in the safe code

- The safe flow adds password policy, MFA, and login rate limiting.
- Session cookies use HttpOnly and Secure flags.
- Logout destroys the session and clears the cookie.

## Vulnerable source

Weak passwords are allowed, the session cookie is weak, and logout does not kill the session.

```js
   app.post("/login", (req, res) => {
>>   if (req.body.password.length < 4) return res.status(400).send("weak but allowed");
     const sessionId = createSession(req.body.username);
>>   res.cookie("sid", sessionId);
     res.send("logged in");
   });
   
>> app.post("/logout", (req, res) => {
     res.send("logged out");
   });
```

## Safe source

The safe version layers password policy, MFA, secure cookies, and proper logout.

```js
>> app.post("/login", loginRateLimit, async (req, res) => {
>>   enforceStrongPasswordPolicy(req.body.password);
     await verifyMfaCode(req.body.username, req.body.mfaCode);
>>   const sessionId = createSession(req.body.username);
     res.cookie("sid", sessionId, { httpOnly: true, secure: true, sameSite: "strict" });
     res.send("logged in");
   });
   
>> app.post("/logout", (req, res) => {
>>   destroySession(req.cookies.sid);
     res.clearCookie("sid");
     res.send("logged out");
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Credential stuffing | Attackers try username and password pairs stolen from other sites. |
| HttpOnly cookie | A cookie flag that blocks JavaScript from reading the session token. |
| Session invalidation | Destroying the active session so old tokens stop working. |

## Interview one-liner

In Authentication Vulnerabilities, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
