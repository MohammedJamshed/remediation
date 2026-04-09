# GraphQL

**Family:** API Security

GraphQL can be risky when schema discovery, query cost, and resolver authorization are left open.

## What to try

- Run introspection to map the schema in the vulnerable setup.
- Send deep nested queries to discuss performance risk.
- Explain that route auth alone is not enough when resolvers expose sensitive fields.

## What changed in the safe code

- The safe server disables schema discovery in production.
- Depth and complexity limits reduce abuse.
- Sensitive resolvers enforce authorization directly.

## Vulnerable source

The endpoint enables schema discovery and trusts resolvers without authorization checks.

```js
   app.use("/graphql", graphqlHTTP({
>>   schema,
     graphiql: true
   }));
   
>> const resolvers = {
     Query: { payroll: () => db.payroll.findMany() }
   };
```

## Safe source

The safe server disables discovery in production, limits query cost, and authorizes resolvers.

```js
   app.use("/graphql", graphqlHTTP({
>>   schema,
     graphiql: process.env.NODE_ENV !== "production",
>>   validationRules: [depthLimit(5), createComplexityRule(200)]
   }));
   
   const resolvers = {
     Query: {
>>     payroll: (_root, _args, ctx) => requireRole(ctx.user, "finance") && db.payroll.findMany()
     }
   };
```

## Jargon in plain English

| Term | Meaning |
| --- | --- |
| Introspection | A GraphQL feature that reveals the schema, types, and fields. |
| Query depth | How many nested levels a query asks the server to traverse. |
| Resolver | The function that fetches data for a GraphQL field. |

## Interview one-liner

In GraphQL, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
