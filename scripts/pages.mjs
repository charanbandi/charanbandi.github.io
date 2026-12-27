import { access, copyFile, mkdir, writeFile } from 'node:fs/promises'

// GitHub Pages serves static files. Match the legacy Vercel routes so
// a link from an older résumé or bookmark still works on either host.
const routes = [
  ['work/genie', '/work/agents/'],
  ['play/talesauce', '/#play'],
  ['research', '/#research'],
]

for (const [source, destination] of routes) {
  const folder = 'out/' + source
  await mkdir(folder, { recursive: true })
  await writeFile(folder + '/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Charan Bandi</title>
<meta http-equiv="refresh" content="0; url=${destination}">
<link rel="canonical" href="https://charanbandi.dev${destination}"></head>
<body><a href="${destination}">Continue to Charan’s portfolio</a></body></html>
`)
}

await mkdir('out/resume', { recursive: true })
await copyFile('out/resume.pdf', 'out/resume/Charan_Bandi_Resume_Portfolio.pdf')
for (const file of ['index.html', '404.html', 'robots.txt', 'sitemap.xml', '_next/static', 'work/agents/index.html', 'work/payments/index.html', 'work/vpn/index.html']) {
  await access('out/' + file)
}
