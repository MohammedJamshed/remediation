# SQL Injection

**Family:** Input Handling

SQL injection happens when user input is merged into a query as code instead of data.

## What to try

- Use payloads like ' OR '1'='1 to explain how the WHERE clause is broken.
- Point out that attacker text becomes SQL syntax in the vulnerable query.
- Mention that broad DB permissions make successful injection worse.

## What changed in the safe code

- The safe code uses placeholders instead of concatenating raw input.
- The DB account is read-only for this flow.
- Input is validated before the query runs.

## Vulnerable source

The user values are appended directly into the SQL string.

```js
   app.post("/login", async (req, res) => {
>>   const query = "SELECT * FROM users WHERE email = '" + req.body.email + "' AND password = '" + req.body.password + "'";
>>   const rows = await db.query(query);
     res.json({ ok: rows.length > 0 });
   });
```

## Safe source

The safe version keeps the SQL fixed and sends input separately as data.

```js
   app.post("/login", async (req, res) => {
>>   const email = validateEmail(req.body.email);
>>   const sql = "SELECT id, password_hash FROM users WHERE email = ? LIMIT 1";
>>   const rows = await readonlyDb.execute(sql, [email]);
     res.json({ ok: rows.length > 0 });
   });
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Parameterized query | A query where placeholders are fixed first and user input is sent separately as plain data. |
| Dynamic SQL concatenation | Building a query by joining strings, often with untrusted input. |
| Least privilege | Giving the database account only the minimum permissions it actually needs. |

## Interview one-liner

In SQL Injection, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
