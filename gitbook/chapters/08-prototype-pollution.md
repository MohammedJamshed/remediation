# Prototype Pollution

**Family:** JavaScript Runtime

Prototype pollution lets attacker-controlled properties change how many objects behave in JavaScript.

## What to try

- Pass keys like __proto__.isAdmin to discuss how polluted objects inherit values.
- Explain that unsafe merge helpers copy special keys without filtering.
- Mention outdated libraries as a common source of this bug.

## What changed in the safe code

- The safe merge blocks __proto__, constructor, and prototype.
- It uses Object.create(null) for untrusted maps.
- Library updates reduce inherited risk.

## Vulnerable source

This helper copies every key, including dangerous prototype-related ones.

```js
   function merge(target, source) {
>>   for (const key in source) {
>>     target[key] = source[key];
     }
     return target;
   }
```

## Safe source

The safe merge blocks special keys and starts from a null-prototype object.

```js
>> function mergeSafe(source) {
>>   const blocked = new Set(["__proto__", "constructor", "prototype"]);
>>   const target = Object.create(null);
     for (const [key, value] of Object.entries(source)) {
       if (blocked.has(key)) continue;
>>     target[key] = value;
     }
     return target;
   }
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| __proto__ | A special property that links an object to its prototype chain. |
| Prototype chain | The inheritance path JavaScript follows while looking up properties. |
| Secure object creation | Creating objects without inherited prototypes when needed, such as Object.create(null). |

## Interview one-liner

In Prototype Pollution, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
