// Turn the production build into one local file, including the Three.js license.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (file) => readFileSync(file, 'utf8')
const html = read('dist/index.html')
const js = html.match(/<script [^>]*src="([^"]+)"[^>]*><\/script>/)
const css = html.match(/<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/)
const license = read('node_modules/three/LICENSE')
const script = read('dist/' + js[1]).replaceAll('</script', '<\\/script')
const bundle = html
  .replace(js[0], () => '<script type="module">/*' + license + '*/\n' + script + '</script>')
  .replace(css[0], () => '<style>' + read('dist/' + css[1]) + '</style>')
writeFileSync('dist/Garden of Dreams.html', bundle)
