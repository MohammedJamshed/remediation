# HTTP Request Smuggling

**Family:** HTTP Layer

Request smuggling abuses parsing differences between front-end and back-end servers to hide a second request.

## What to try

- Describe a CL.TE mismatch where the front end and back end disagree on request boundaries.
- Explain that this usually requires a reverse proxy plus origin server setup.
- Mention that consistent parsing and patching are the main fixes.

## What changed in the safe code

- The safe configuration rejects conflicting framing headers.
- Front end and back end use consistent HTTP parsing rules.
- Proxy software is kept updated.

## Vulnerable source

This raw request shows the kind of conflicting framing that can trigger parser disagreement.

```http
   POST / HTTP/1.1
>> Host: app.example
>> Content-Length: 4
   Transfer-Encoding: chunked
   
>> 0
   
   GET /admin HTTP/1.1
   Host: app.example
```

## Safe source

The safe edge rejects malformed framing and normalizes request handling.

```nginx
   server {
>>   ignore_invalid_headers on;
>>   if ($http_transfer_encoding != "") { return 400; }
     proxy_http_version 1.1;
     proxy_request_buffering on;
   }
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| CL.TE | A mismatch where one server trusts Content-Length and another trusts Transfer-Encoding. |
| Proxy | An intermediary server that forwards requests to another server. |
| Ambiguous headers | Conflicting or unclear headers that components interpret differently. |

## Interview one-liner

In HTTP Request Smuggling, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
