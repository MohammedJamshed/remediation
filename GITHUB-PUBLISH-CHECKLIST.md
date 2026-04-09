# GitHub Publish Checklist

## 1. Install Git

Install Git for Windows if `git` is not available yet.

## 2. Open this repo folder

Use:

```powershell
cd "C:\Users\mdjam\OneDrive\Documents\New project"
```

## 3. Initialize and commit

```powershell
git init
git add .
git commit -m "Add security lab showcase, EPUB, GitBook, and GitHub Pages docs"
git branch -M main
```

## 4. Connect GitHub repo

Create an empty GitHub repository, then run:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

## 5. Enable GitHub Pages

In GitHub:

1. Open `Settings`
2. Open `Pages`
3. Choose `Deploy from a branch`
4. Choose branch `main`
5. Choose folder `/docs`
6. Save

## 6. Open public URL

Your site will be available at:

```text
https://YOUR_USERNAME.github.io/YOUR_REPO/
```

## 7. Rebuild docs after content changes

If you update the vulnerability data, rebuild the static site before pushing:

```powershell
npm run build:pages
git add .
git commit -m "Update docs"
git push
```
