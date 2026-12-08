# GSC & GA4 Export Folder (`mmgrid.com`)

Drop daily or weekly Google Search Console CSV exports (`Queries.csv`, `Pages.csv`) from the verified `sc-domain:mmgrid.com` property into this directory if Adspirer Marketing Analytics MCP is not yet authenticated.

Recommended GSC export cadence:
- Performance → Search results → Last 7 days / Last 28 days → Export → CSV
- File naming: `gsc-queries-YYYY-MM-DD.csv` and `gsc-pages-YYYY-MM-DD.csv`

The daily SEO automation checks this directory first, compares metrics against the latest log in `seo-logs/`, and generates or applies page/keyword optimizations.
