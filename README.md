# Data Reports

Bring AI data analysis into DeepSeek Harness: ask questions, run analyses, and produce reports — with results delivered right back in the conversation.

## What it does

- **Start an analysis in one sentence**: ask a business question and the plugin picks a suitable knowledge base, runs the analysis, and returns the conclusion.
- **Knowledge base recommendations**: lists the available knowledge bases (own / shared / public) for your question and recommends one for your confirmation.
- **Built-in market data**: ships a US equity daily quotes knowledge base, so stock, market and trading questions work right away.
- **Turn conclusions into reports**: render the analysis into PPT, HTML or illustrated reports.
- **Follow-up in the same session**: keep asking in an existing analysis and preserve the context.
- **Unified artifact handling**: charts, Excel and other artifacts come with download links; PPT / HTML / illustrated reports open in the platform to view and edit.
- **Report style selector**: a selector in the composer tool row picks the report style — Tech Blue, Academic Report, Black Gold Business, Data Dashboard, Comic, Ivory Business, Cyberpunk, or Default (Chinese UI: 科技蓝风、学术报告风、黑金商务风、数据看板风、漫画风、象牙白商务风、赛博朋克风). The selected style is appended to `make_ppt` / `make_html` / `make_illustration_report` requests.
- **Artifacts panel**: a global “Report artifacts” (报告产物) entry in the left sidebar opens a tab bar — Overview first, then one tab per generated artifact named from the page `<title>` (falling back to a humanized file name). Clicking a tab previews it inline in the panel.

## How to use

Just ask in the conversation, for example:

- "What was GMV per channel last month? Compare them for me."
- "Show the DAU trend over the last 30 days and generate a PPT."
- "What has NVIDIA's stock done over the past year?"

When a knowledge base needs to be selected first, the plugin lists candidates and recommends one; confirm and the analysis starts. The process is shown as cards, and once done you can read the conclusion, keep asking, or generate a report.

## Sign in

You sign in once from the plugin page in DSH; the browser authorization is saved automatically. When the sign-in expires, the plugin page prompts you to sign in again.

## Interface language

Follows the DSH interface language; Chinese and English are supported.

## Installation

In DSH, install the plugin package (`.tgz`) from **Plugins → Add plugin**, or point it at a local directory; then enable it in the plugin list.