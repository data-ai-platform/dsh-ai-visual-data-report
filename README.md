# Data Reports

Bring AI data analysis into DeepSeek Harness: ask questions, run analyses, and produce reports — with results delivered right back in the conversation.

## What it does

- **Start an analysis in one sentence**: ask a business question and the plugin picks a suitable knowledge base, runs the analysis, and returns the conclusion.
- **Knowledge base recommendations**: lists the available knowledge bases (own / shared / public) for your question and recommends one for your confirmation.
- **Built-in market data**: ships a US equity daily quotes knowledge base, so stock, market and trading questions work right away.
- **Turn conclusions into reports**: render the analysis into PPT, HTML or illustrated reports.
- **Follow-up in the same session**: keep asking in an existing analysis and preserve the context.
- **Unified artifact handling**: charts, Excel and other artifacts come with download links; PPT / HTML / illustrated reports open on Axirow to view and edit.
- **Data semantic library**: a full left-sidebar page for semantic libraries, data connections and knowledge items (create / edit / delete, connection tests, table browsing, knowledge-item import and file upload, recommended questions). When installed alone, it registers its own **数据语义库** and **报告产物** entries; when `dsh-ai-data-dashboard` is also enabled, it shares the dashboard's **数据语义库** entry and contributes report artifacts to the dashboard's **看板 → 报告产物** source instead of adding extra sidebar entries.
- **Report style selector**: a selector in the composer tool row picks the report style — Tech Blue, Academic Report, Black Gold Business, Data Dashboard, Comic, Ivory Business, Cyberpunk, or Default (Chinese UI: 科技蓝风、学术报告风、黑金商务风、数据看板风、漫画风、象牙白商务风、赛博朋克风). The selected style is appended to `make_ppt` / `make_html` / `make_illustration_report` requests. When `dsh-ai-data-dashboard` is enabled, the dashboard's single **看板** menu in the composer is the shared style control (its six styles, without Tech Blue) and syncs the selection to this plugin; the seven-style selector here remains available when installed alone.
- **Artifacts panel**: a tab bar lists the generated artifacts — Overview first, then one tab per artifact named from the page `<title>` (falling back to a humanized file name). Clicking a tab previews it inline in the panel. It is a standalone **报告产物** left-sidebar entry when installed alone, and is embedded as **看板 → 报告产物** when `dsh-ai-data-dashboard` is enabled.
- **Request retries**: transient network errors and HTTP 408 / 425 / 429 / 5xx responses are retried up to 3 times for API, OAuth, preview and artifact requests; 401 and business errors are not retried.

## How to use

Just ask in the conversation, for example:

- "What was GMV per channel last month? Compare them for me."
- "Show the DAU trend over the last 30 days and generate a PPT."
- "What has NVIDIA's stock done over the past year?"

When a knowledge base needs to be selected first, the plugin lists candidates and recommends one; confirm and the analysis starts. The process is shown as cards, and once done you can read the conclusion, keep asking, or generate a report.

## Sign in

You sign in once from the plugin page in DSH; the browser authorization is saved automatically. When the sign-in expires, the semantic-library account bar and artifact preview panel can open Axirow OAuth directly without leaving the sidebar. This plugin shares the Axirow login token with `dsh-ai-data-dashboard` and `dsh-ai-html-report`: the default shared file is `~/.dsh/ai-shared/token`, and logging in or saving a token in any of the three syncs all three plugins. Legacy per-plugin token files are still read and the newest one is used for migration.

## Interface language

Follows the DSH interface language; Chinese and English are supported.

## Installation

In DSH, install the plugin package (`.tgz`) from **Plugins → Add plugin**, or point it at a local directory; then enable it in the plugin list.
