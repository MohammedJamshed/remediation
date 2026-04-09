# Path Traversal

**Family:** File Access

Path traversal lets attackers escape the intended folder with values like ../../etc/passwd.

## What to try

- Try ../../windows/win.ini or ../../etc/passwd in the file parameter.
- Show that direct user input reaches the file system call.
- Explain that high OS privilege increases impact.

## What changed in the safe code

- The safe code resolves the path and ensures it stays in the intended base directory.
- It only serves known files from an allowlist.
- The process should run with low OS privileges.

## Vulnerable source

The file path is built directly from user input.

```js
   app.get("/download", (req, res) => {
>>   const filePath = path.join(__dirname, "docs", req.query.file);
>>   res.sendFile(filePath);
   });
```

## Safe source

The safe version normalizes, validates, and allowlists the file.

```js
>> app.get("/download", (req, res) => {
>>   const allowed = new Set(["guide.pdf", "policy.pdf"]);
     if (!allowed.has(req.query.file)) return res.status(400).send("blocked");
>>   const baseDir = path.join(__dirname, "docs");
>>   const resolved = path.resolve(baseDir, req.query.file);
     if (!resolved.startsWith(baseDir)) return res.status(400).send("blocked");
     res.sendFile(resolved);
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Normalize | Convert a path into a standard form before checking it. |
| Allowlist | A list of known-good files or folders the app permits. |
| OS privilege | The operating system permissions granted to the process. |

## Interview one-liner

In Path Traversal, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
