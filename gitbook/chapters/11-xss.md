# Cross Site Scripting (XSS)

**Family:** Browser Security

XSS happens when attacker input reaches HTML or JavaScript without the right encoding or sanitization.

## What to try

- Use payloads like <script>alert(1)</script> or an image onerror example.
- Show that innerHTML turns attacker text into executable markup.
- Explain that CSP helps, but safe encoding is the primary fix.

## What changed in the safe code

- The safe page uses textContent instead of innerHTML.
- Input is sanitized before rendering.
- A CSP header blocks unexpected script sources.

## Vulnerable source

The page writes raw query data into the DOM with innerHTML.

```html
   <h1>Search</h1>
   <div id="result"></div>
   <script>
>>   document.getElementById("result").innerHTML = new URLSearchParams(location.search).get("q");
   </script>
```

## Safe source

The safe page sanitizes input and inserts it as text, not HTML.

```html
>> <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'">
   <h1>Search</h1>
   <div id="result"></div>
>> <script>
>>   const safeValue = sanitizeText(new URLSearchParams(location.search).get("q") || "");
     document.getElementById("result").textContent = safeValue;
   </script>
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Output encoding | Escaping characters so user input is treated as text instead of code. |
| CSP | Content Security Policy, a browser rule set that restricts script execution sources. |
| Dangerous DOM API | An API like innerHTML that interprets strings as markup. |

## Interview one-liner

In Cross Site Scripting (XSS), the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
