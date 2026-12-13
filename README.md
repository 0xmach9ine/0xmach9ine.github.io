# Lalith Nayan’s blog

The site is built with Hugo and the customized Rusty Poison theme. Write-ups live in content/posts and original research in content/research. The public homepage, About page, and existing K8s article keep their URLs. The old Archive URL redirects to Write-ups.

## Build locally

Install Hugo Extended 0.172.0 and Node.js 24. From the repository root, run:

    npm ci
    npm run build

The output is in public, including the Pagefind search index. For a local build with preview URLs:

    hugo --minify --baseURL http://127.0.0.1:1320/
    npm run search
    python -m http.server 1320 --bind 127.0.0.1 --directory public

## GitHub Pages

Set the Pages source to GitHub Actions and retain lalithnayan.com as the custom domain. Pull requests build and index the site. The Pages deployment runs only on main.

Rusty Poison is vendored from upstream revision 4f6ad0a with this site’s customizations. Its notices and license are in the theme directory.
