const fs = require('node:fs')
const path = require('node:path')
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8')
module.exports = function bundle(){
  const css = read('../tracker-tabs.css') + `
    .tracker-tabs,#install,#install-app,a[href="/download"] {display:none!important}
    html:root {--tab-room: 12px}
    body {font-family:system-ui,sans-serif}
    button,input,select,.mission label {min-height:44px}
    input[type=checkbox],input[type=radio] {min-height:0}
    @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
  `
  const pages = ['index','kitt'].map(page => read('../'+page+'.html')
    .replace(/<script src="[^"]+"><\/script>/g,'')
    .replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g,'')
    .replace('    initSupabase();','')
    .replace(/const SUPABASE_(URL|KEY) = "[^"]+";/g,'const SUPABASE_$1 = "";')
    .replace(/'serviceWorker'\s*in navigator/g,'false')
    .replaceAll('Android alerts enabled.', 'Break alerts requested.')
    .replaceAll('localStorage.', 'window.trackerStore.')
    .replace('src="/icon.svg"', 'src="data:image/svg+xml,'+encodeURIComponent(read('../icon.svg'))+'"')
    .replace('<link rel="stylesheet" href="./tracker-tabs.css">',()=>'<style>'+css+'</style>')
    .replace('<head>',()=>'<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src blob: data:"><script>'+read('bridge.js')+'</script>'))
  const code='export default '+JSON.stringify(pages)+'\n'
  if(!fs.existsSync(path.join(__dirname,'generated.ts')) || read('generated.ts')!==code)
    fs.writeFileSync(path.join(__dirname,'generated.ts'),code)
}
