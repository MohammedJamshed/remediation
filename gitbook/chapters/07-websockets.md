# WebSockets

**Family:** Realtime

WebSocket issues appear when connections or messages are trusted too much after the handshake.

## What to try

- Connect without authentication and send actions for another user.
- Send oversized messages to discuss availability risk.
- Explain that every message needs validation, not just the first handshake.

## What changed in the safe code

- The safe code authenticates the connection before accepting it.
- Each message is schema-validated and authorized.
- Rate and size limits reduce abuse.

## Vulnerable source

The socket trusts any client and processes raw messages directly.

```js
>> wss.on("connection", (socket) => {
>>   socket.on("message", (raw) => {
>>     const message = JSON.parse(raw);
       processAdminAction(message);
     });
   });
```

## Safe source

The safe version authenticates, validates, authorizes, and rate-limits messages.

```js
>> wss.on("connection", authenticateSocket, (socket, req) => {
>>   enforceSocketRateLimit(socket);
     socket.on("message", (raw) => {
>>     if (raw.length > 4096) return socket.close();
>>     const message = validateMessageSchema(JSON.parse(raw));
       authorizeSocketAction(req.user, message);
       processApprovedAction(message);
     });
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| wss:// | The TLS-protected version of WebSockets, similar to https:// |
| Handshake | The opening step where the WebSocket connection is first established. |
| Message size limit | A cap on how much data one message can carry. |

## Interview one-liner

In WebSockets, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
