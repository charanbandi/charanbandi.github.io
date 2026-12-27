import { copyFile, cp, mkdir, writeFile } from 'node:fs/promises'

// Publish only files explicitly meant for Pages. Other project sites such
// as /TaleSauce/ have their own repositories and stay on GitHub.
await cp('pages', 'out', { recursive: true })
await mkdir('out/resume', { recursive: true })
await copyFile('public/resume.pdf', 'out/resume.pdf')
await copyFile('public/resume.pdf', 'out/resume/Charan_Bandi_Resume_Portfolio.pdf')

const routes = [
  ['', '/'],
  ['work/agents', '/work/agents'],
  ['work/payments', '/work/payments'],
  ['work/vpn', '/work/vpn'],
  ['work/genie', '/work/agents'],
  ['play/talesauce', '/#play'],
  ['research', '/#research'],
]

for (const [source, path] of routes) {
  const directory = source ? 'out/' + source : 'out'
  const destination = 'https://charanbandi.dev' + path
  await mkdir(directory, { recursive: true })
  await writeFile(directory + '/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Charan Bandi</title>
  <link rel="canonical" href="${destination}">
  <script>
    const target = new URL("${destination}")
    target.search = location.search
    if (location.hash) target.hash = location.hash
    location.replace(target.href)
  </script>
  <noscript><meta http-equiv="refresh" content="0;url=${destination}"></noscript>
</head>
<body><a href="${destination}">Visit Charan’s portfolio</a></body>
</html>
`, { flag: 'wx' })
}
