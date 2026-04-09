# Server Side Template Injection (SSTI)

**Family:** Template Security

SSTI happens when user input is treated as part of a server-side template instead of plain data.

## What to try

- Submit expressions like {{7*7}} or engine-specific payloads.
- Explain that rendering attacker input as a template turns it into code execution or data access.
- Mention sandboxing and least privilege as defense layers.

## What changed in the safe code

- The safe code keeps the template fixed on the server.
- User input is inserted as escaped data only.
- Template execution remains sandboxed and low privilege.

## Vulnerable source

The attacker controls the template string, not just the data passed into it.

```js
   app.post("/welcome", (req, res) => {
>>   res.send(templateEngine.render(req.body.template, { user: req.user }));
   });
```

## Safe source

The template is fixed and user content is passed as escaped data.

```js
>> app.post("/welcome", (req, res) => {
>>   res.send(templateEngine.render("welcome.html", { displayName: escapeHtml(req.body.displayName) }));
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Template engine | Software that renders HTML or text from templates plus data. |
| Sandbox | A restricted execution environment that limits what template code can do. |
| User-controlled template | A template string partly or fully supplied by the user. |

## Interview one-liner

In Server Side Template Injection (SSTI), the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
