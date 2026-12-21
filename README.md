# Alioth Digital website

## Preview the editorial redesign

Serve the repository root with `python -m http.server 8765 --bind 127.0.0.1`
and visit `http://127.0.0.1:8765/`. The HTML and assets are served directly
and require no build step or runtime package installation.

Edit `_includes/chrome.inc` to update the shared header, footer, cookie notice
or meeting dialog, then run `python scripts/sync_chrome.py`. Run
`python scripts/sync_chrome.py --check` to check all static routes for stale
markup. See [the redesign audit](docs/redesign-audit.md) for the route
comparison and release checks.

## Deploying the technical SEO fixes on Hostinger

The preferred homepage is `https://aliothdigital.com/`. The root `.htaccess`
permanently redirects explicit `/index.html` requests to that URL, redirects
`/sitemap.html` to `/sitemap.xml`, and normalises production HTTP and `www`
requests to HTTPS on the non-www hostname. Redirects preserve query strings.

1. In Hostinger hPanel, open the production website's **File Manager**, then
   its `public_html` directory.
2. Download a copy of the existing hosted `.htaccess`. If it contains other
   hosting rules, retain those and put this checkout's rewrite rules above them.
   Remove the old rule that returns 404 for homepage query strings.
3. Upload the new WebP files in `images/` and `images/blog/` before deploying the
   updated HTML, `css/style.css`, and `robots.txt`. Keep their directory structure.
4. Save the `.htaccess` changes and purge the website/CDN cache if enabled.
5. Verify the responses below, then rerun the SEO audit. Google Search Console's
   URL Inspection can be used to request a fresh crawl of the preferred homepage.

| Request | Expected response |
| --- | --- |
| `https://aliothdigital.com/` | 200, with its existing self-referencing canonical |
| `https://aliothdigital.com/index.html` | 301 to `https://aliothdigital.com/` |
| `https://www.aliothdigital.com/` | 301 to `https://aliothdigital.com/` |
| `https://www.aliothdigital.com/index.html` | 301 to `https://aliothdigital.com/` |
| `https://www.aliothdigital.com/services.html` | 301 to `https://aliothdigital.com/services.html` |
| `https://aliothdigital.com/index.html?utm_source=test` | 301 to `https://aliothdigital.com/?utm_source=test` |
| `https://aliothdigital.com/?utm_source=test` | 200 |
| `https://www.aliothdigital.com/sitemap.html` | 301 directly to `https://aliothdigital.com/sitemap.xml` |
| `https://aliothdigital.com/sitemap.xml` | 200 with an XML content type |
| `https://aliothdigital.com/blog/nonexistent-page.html` | 404 with the site's custom error page |
| `https://aliothdigital.com/default.php` | 404 with the site's custom error page |
| `https://aliothdigital.com/thank-you.html` | 200 with a `noindex` meta tag and crawling allowed by `robots.txt` |
| `https://aliothdigital.com/images/landing-hero.webp` | 200 with `Content-Type: image/webp` |

Check redirects in browser developer tools under **Network**, with caching
disabled, or with `curl -I URL`. A plain Python static preview server does not
execute `.htaccess`; actual redirect responses must be checked on Apache or
Hostinger after deployment. Use a full GET to check 404 content and `noindex`
tags. Review sitemap processing and the priority landing pages in Search
Console after deployment.
