# DOM Based Vulnerabilities

**Family:** Browser Security

DOM-based flaws occur in the browser when client-side code moves attacker input into unsafe DOM sinks.

## What to try

- Put a payload in location.hash or location.search and watch the client script reflect it.
- Explain that the server may never see the attack because it happens in the browser.
- Mention CSP as a backup control.

## What changed in the safe code

- The safe code sanitizes browser-controlled input first.
- It uses textContent instead of innerHTML.
- A CSP reduces impact if a sink is missed.

## Vulnerable source

The script copies the URL hash directly into innerHTML.

```html
   <div id="status"></div>
   <script>
>>   document.getElementById("status").innerHTML = location.hash.slice(1);
   </script>
```

## Safe source

The safe script treats the value as text, not markup.

```html
>> <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'">
   <div id="status"></div>
   <script>
>>   const value = sanitizeText(location.hash.slice(1));
     document.getElementById("status").textContent = value;
   </script>
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| DOM sink | A browser API that consumes data and can turn it into code or markup. |
| Client-side input | Data from the URL, storage, postMessage, or another browser-controlled source. |
| Safe DOM API | An API like textContent used with validated values. |

## Interview one-liner

In DOM Based Vulnerabilities, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
