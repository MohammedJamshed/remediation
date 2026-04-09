# Security Lab Showcase

Interview-ready demo repo for 21 common web vulnerabilities.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## Included

- Sidebar navigation for all 21 vulnerabilities
- Compare page for vulnerable vs safe code
- Vulnerable-only and safe-only pages
- Highlighted changed lines
- Plain-English jargon explanations
- Interview talking points for each topic
- Project MCP client config in `.mcp.json` pointing to the Kali VM

## Routes

- `/` home page
- `/compare/:slug` side-by-side vulnerable vs safe page
- `/view/vulnerable/:slug` vulnerable page only
- `/view/safe/:slug` safe page only

## Kali Linux use

1. Copy or zip this folder to your Kali machine.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## MCP client

The repo includes a project-level MCP config at `.mcp.json`:

- Server name: `kali-security-lab`
- Command: `python3`
- Client script: `C:\Users\mdjam\Downloads\MCP-Kali-Server-main\MCP-Kali-Server-main\client.py`
- Server URL: `http://192.168.19.128:5000/`

This now mirrors the Claude MCP client style you shared. If the client script path changes on your machine, update the `args[0]` value in `.mcp.json`.

## Notes

- This project is for interview prep and learning.
- Some topics such as HTTP request smuggling and cache-layer attacks usually need multi-tier infrastructure to reproduce fully. This repo still shows the exact insecure vs secure source patterns and the explanation you can say in interviews.

## GitHub Pages mobile URL

This repo can now be published as a static docs site from the `docs` folder.

1. Run `npm run build:pages`.
2. Push the repo to GitHub.
3. Open GitHub repository `Settings` -> `Pages`.
4. Under `Build and deployment`, choose `Deploy from a branch`.
5. Select your branch, then choose the `/docs` folder.
6. Save.

GitHub will publish a public URL like:

`https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPOSITORY_NAME/`

The generated static site entry file is `docs/index.html`, and it is mobile-friendly.
