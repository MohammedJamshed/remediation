# Command Injection

**Family:** Execution

Command injection happens when user input changes the meaning of an OS command.

## What to try

- Use 8.8.8.8 && whoami to explain how shell metacharacters chain commands.
- Point out that exec with one string is the risky part.
- Mention that restricted OS permissions reduce impact but do not remove the bug.

## What changed in the safe code

- The safe code avoids shell parsing and uses execFile.
- Input is validated before use.
- The service still runs as a restricted OS account.

## Vulnerable source

The input is appended into a shell command string.

```js
   app.post("/ping", (req, res) => {
>>   exec("ping -c 1 " + req.body.host, (err, stdout) => {
       res.type("text/plain").send(stdout);
     });
   });
```

## Safe source

The safe version validates the host and avoids a shell.

```js
>> app.post("/ping", (req, res) => {
>>   const host = allowlistedHostname(req.body.host);
>>   execFile("ping", ["-c", "1", host], { shell: false }, (err, stdout) => {
       res.type("text/plain").send(stdout);
     });
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| System call | A call from the application to the operating system or shell. |
| Allowlist validation | Only accepting values that exactly match a safe approved set. |
| Restricted service account | An OS account with minimal permissions. |

## Interview one-liner

In Command Injection, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
