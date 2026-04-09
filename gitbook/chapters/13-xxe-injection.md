# XXE Injection

**Family:** Parser Security

XML external entity attacks abuse XML parser features to read files or trigger outbound requests.

## What to try

- Submit XML that defines an entity pointing to a local file.
- Explain that the parser expands the entity before business logic sees the data.
- Mention that file and network privilege limits reduce impact.

## What changed in the safe code

- The safe parser disables external entities and DTD processing.
- XML input is validated against expected structure.
- The process should not have broad file or network access.

## Vulnerable source

The XML parser accepts DTDs and external entities.

```xml
>> <!DOCTYPE user [
>>   <!ENTITY secret SYSTEM "file:///etc/passwd">
   ]>
>> <user>
     <name>&secret;</name>
   </user>
```

## Safe source

The parser explicitly disables dangerous XML features before parsing.

```js
>> const parser = new XmlParser({
>>   resolveEntities: false,
>>   allowDtd: false
   });
   const payload = validateXmlShape(req.body);
   const doc = parser.parse(payload);
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| External entity | An XML feature that can reference local files or remote resources. |
| Secure parser | A parser configured to disable dangerous entity resolution features. |
| DTD | Document Type Definition, where XML entities can be declared. |

## Interview one-liner

In XXE Injection, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
