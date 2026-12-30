import subprocess,base64,glob,os,json
P={os.path.basename(f)[:-4]:'data:image/jpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('pics/*.jpg'))}
open('pics.js','w').write('export const PIC='+json.dumps(P)+';')
subprocess.run("npx esbuild game.js --bundle --minify --format=iife --target=chrome73 --outfile=out.js --log-level=warning",shell=True,check=True)
subprocess.run('npx esbuild worker.js --bundle --minify --format=iife --target=chrome73 --outfile=w.js --log-level=warning',shell=True,check=True)
F='node_modules/@fontsource/';css='';BR='U+0951-0952,U+0964-0965,U+0980-09FE,U+200C-200D,U+20B9,U+25CC';LR='U+0000-00FF,U+2000-200B,U+200E-206F,U+2190-2193,U+2122'
for fam,p,ws in(('NS','noto-sans-bengali',('500','700')),('BD','baloo-da-2',('700',)),('HS','hind-siliguri',('700',))):
  for w in ws:
    for s,r in(('bengali',BR),)+((('latin',LR),) if fam=='NS' else ()):
      css+="@font-face{font-family:%s;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n"%(fam,w,base64.b64encode(open(F+p+'/files/'+p+'-%s-%s-normal.woff2'%(s,w),'rb').read()).decode(),r)
h=open('shell.html').read().replace('/*WS*/','window.__WS='+json.dumps(open('w.js').read()).replace('</','<\\/')).replace('/*FONT*/',css).replace('/*JS*/',open('out.js').read().replace('</script','<\\/script'))
m=os.environ.get('MAIL','ubabutalha@gmail.com');h=h.replace('<!--MAIL-->','<dt>ইমেইল</dt><dd data-raw>%s</dd>'%m if m else '')
open('index.html','w').write(h);print(len(h)//1024,'KB')
