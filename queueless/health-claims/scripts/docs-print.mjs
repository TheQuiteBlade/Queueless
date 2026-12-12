// Wraps the marked HTML of DOCS.md in a print page (A4, table styles).
// Usage: bun scripts/docs-print.mjs <body.html> <out.html>
import { readFileSync, writeFileSync } from 'node:fs'

const [, , bodyPath, outPath] = process.argv
if (!bodyPath || !outPath) {
  console.error('Usage: bun scripts/docs-print.mjs <body.html> <out.html>')
  process.exit(1)
}

const body = readFileSync(bodyPath, 'utf8')

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>MediClaim — project documentation</title>
<style>
  @page { size: A4; margin: 16mm 14mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Segoe UI", "Inter", system-ui, -apple-system, Arial, sans-serif;
    font-size: 10.5pt; line-height: 1.5; color: #17201f; margin: 0;
  }
  h1 { font-size: 22pt; line-height: 1.15; margin: 0 0 8px; letter-spacing: -0.02em; }
  h2 {
    font-size: 14pt; margin: 26px 0 10px; padding-bottom: 5px;
    border-bottom: 1.5px solid #0d7a6f; color: #0b5f57; page-break-after: avoid;
  }
  h3 { font-size: 11.5pt; margin: 18px 0 6px; color: #0b5f57; page-break-after: avoid; }
  h4 { font-size: 10.5pt; margin: 14px 0 4px; page-break-after: avoid; }
  p, ul, ol, table { margin: 6px 0; }
  ul, ol { padding-left: 20px; }
  li { margin: 2px 0; }
  strong { color: #0b3d38; }
  hr { border: 0; border-top: 1px solid #d7e3e0; margin: 20px 0; }
  a { color: #0d7a6f; text-decoration: none; word-break: break-all; }
  code {
    font-family: "Cascadia Mono", Consolas, monospace; font-size: 8.8pt;
    background: #eef5f3; padding: 1px 4px; border-radius: 3px; color: #0b3d38;
  }
  pre {
    background: #f4f8f7; border: 1px solid #d7e3e0; border-radius: 6px;
    padding: 10px 12px; overflow-x: auto; page-break-inside: avoid;
  }
  pre code { background: none; padding: 0; font-size: 8.6pt; }
  table {
    width: 100%; border-collapse: collapse; font-size: 8.6pt;
    page-break-inside: auto; margin: 8px 0 14px;
  }
  th, td { border: 1px solid #d7e3e0; padding: 3px 6px; text-align: left; vertical-align: top; }
  th { background: #eef5f3; font-weight: 600; color: #0b3d38; }
  tr { page-break-inside: avoid; }
  tbody tr:nth-child(even) { background: #fafcfc; }
  blockquote { margin: 8px 0; padding: 6px 12px; border-left: 3px solid #0d7a6f; background: #f4f8f7; }
  h1 + p { color: #4a5a58; font-size: 10.5pt; }
</style>
</head>
<body>
${body}
</body>
</html>
`

writeFileSync(outPath, html)
console.log('wrote', outPath, html.length, 'bytes')
