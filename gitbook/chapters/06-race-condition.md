# Race Condition

**Family:** Concurrency

Race conditions appear when two requests act on the same state before the server updates it safely.

## What to try

- Trigger two purchase requests at once against stock quantity 1.
- Explain why a disabled button in the browser is not a real defense.
- Mention transactions, locking, and idempotency keys.

## What changed in the safe code

- The safe code checks and updates stock inside one transaction.
- Server-side validation happens under a lock.
- Idempotency prevents duplicate retries from charging twice.

## Vulnerable source

Stock is checked and updated in separate steps with a timing gap in between.

```js
   app.post("/buy", async (req, res) => {
>>   const product = await db.products.findById(req.body.id);
>>   if (product.stock < 1) return res.status(409).send("sold out");
>>   await slowPaymentStep();
     await db.products.update(req.body.id, { stock: product.stock - 1 });
     res.send("purchased");
   });
```

## Safe source

The stock check and stock update happen atomically inside a transaction.

```js
>> app.post("/buy", async (req, res) => {
>>   await db.transaction(async (tx) => {
       const product = await tx.products.findForUpdate(req.body.id);
>>     if (product.stock < 1) throw new Error("sold out");
>>     await tx.idempotency.assertUnused(req.headers["idempotency-key"]);
       await tx.products.update(req.body.id, { stock: product.stock - 1 });
     });
     res.send("purchased");
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Atomic operation | A change completed as one indivisible step. |
| Locking | Temporarily blocking other operations on the same shared resource. |
| Idempotent API | Calling the same operation more than once leads to the same final result. |

## Interview one-liner

In Race Condition, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
