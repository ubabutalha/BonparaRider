import subprocess,base64
subprocess.run("npx esbuild game.js --bundle --minify --format=iife --target=chrome70 --outfile=out.js --log-level=warning",shell=True,check=True)
f='node_modules/@fontsource/hind-siliguri/files/hind-siliguri-%s-%s-normal.woff2';css=''
for w in('500','700'):
  for s,r in(('bengali','U+0951-0952,U+0964-0965,U+0980-09FE,U+200C-200D,U+20B9,U+25CC'),('latin','U+0000-00FF,U+2000-200B,U+200E-206F,U+2122')):
    css+="@font-face{font-family:HS;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n"%(w,base64.b64encode(open(f%(s,w),'rb').read()).decode(),r)
h=open('shell.html').read().replace('/*FONT*/',css).replace('/*JS*/',open('out.js').read().replace('</script','<\\/script'))
open('index.html','w').write(h);print(len(h)//1024,'KB')
