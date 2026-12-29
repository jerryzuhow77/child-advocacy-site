"""Build the multilingual static stage into a staging directory, never a live checkout.

Requires Python 3.10+, beautifulsoup4 and opencc-python-reimplemented.
Run from a checkout of the site. Data input is the owner's exported article, artwork, stylesheet and audio.
"""
import argparse
from pathlib import Path
import re,json,shutil,opencc
from bs4 import BeautifulSoup,Comment
from html import escape
from urllib.parse import urlsplit

if not __debug__:
 raise RuntimeError('Safety checks require Python without -O')
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--archive',required=True,type=Path,help='Path to the article export')
cli.add_argument('--base',type=Path,default=Path.cwd(),help='Latest complete site or staging source')
cli.add_argument('--out',required=True,type=Path,help='Empty staging output')
opt=cli.parse_args()
src=opt.base.resolve()
out=opt.out.resolve()
orig=opt.archive.resolve()
if out in (src,orig) or (out.exists() and any(out.iterdir())):
 raise ValueError('Choose a new empty output directory')
here=Path(__file__).resolve().parent
V='historical-cases/regions/taiwan/tainan-tom-bear-case/v14/'
assets=V+'stage/'
pages=['index.html','en/index.html','ja/index.html']
paths={'zh-Hant':V,'zh-Hans':V+'zh-Hans/','en':'en/'+V,'ja':'ja/'+V}
d=orig

source=BeautifulSoup((d/'before.html').read_text('utf8'),'html.parser')
def translatable(s):return bool(re.search('[一-龥]',s))
def parts(root):
 for node in root.find_all(string=True):
  if isinstance(node,Comment):continue
  s=str(node).strip()
  if translatable(s):yield node,None,s
 for el in root.find_all(True):
  for attr in ('aria-label','alt','title','data-curtain-title','data-curtain-kicker'):
   s=el.get(attr,'').strip()
   if translatable(s):yield el,attr,s
unique=list(dict.fromkeys(s for _,_,s in parts(source)))

stage=out/assets;stage.mkdir(parents=True,exist_ok=True)
prefix='/child-advocacy-site/'
base=prefix+assets
cv=opencc.OpenCC('tw2sp')
pairs=json.loads((here/'dual.json').read_text('utf8'))
assert len(pairs)==len(unique)==406
langs=list(paths)
def translate(s,lang):
 if lang=='zh-Hant':return s
 if lang=='zh-Hans':return cv.convert(s)
 return pairs[unique.index(s)][0 if lang=='en' else 1]
def cp(s,t):
 t.parent.mkdir(exist_ok=True,parents=True);shutil.copyfile(s,t)
for p in (orig/'images').rglob('*.webp'):
 assert p.read_bytes()[8:12]==b'WEBP'
 cp(p,stage/p.relative_to(orig))
assert len(list((stage/'images').rglob('*.webp')))==26
cp(orig/'dew-pavilion.m4a',stage/'audio/dew-pavilion.m4a')
cp(orig/'assets'/'index-Bg74Qe5R.css',stage/'theatre.css')
for f in ['performance.js','reading.css']:
 cp(here.parents[1]/assets/f,stage/f)
titles=['台南湯姆熊割喉案｜他說不會判死，後來真的沒有判死','台南汤姆熊割喉案｜他说不会判死，后来真的没有判死','The Tainan Tom’s World Case | The Keeper and the Traveler','台南トムズワールド事件｜灯守と旅人']
actions=['V14 紙雕戲臺・免登入閱讀 →','V14 纸雕戏台・免登录阅读 →','V14 paper theatre · No sign-in needed →','V14 紙彫り劇場・ログイン不要 →']
oldact=['V14 重建版・免登入閱讀 →','V14 重建版・免登录阅读 →','Read the V14 reconstruction without signing in →','V14 再構築版をログインせずに読む →']
def generate():
 for i,(lang,rel) in enumerate(paths.items()):
  path=rel+'index.html'
  old=(src/path).read_text('utf8')
  root=BeautifulSoup((orig/'before.html').read_text('utf8'),'html.parser')
  for t,k,v in list(parts(root)):
   if k:t[k]=translate(v,lang)
   elif lang!='zh-Hant':t.replace_with(str(t).replace(v,translate(v,lang)))
  for el in root.select('[style]'):del el['style']
  for el in root.find_all(string=lambda t:isinstance(t,Comment)):el.extract()
  for el in root.select('[src]'):
   v=el['src'].lstrip('/')
   assert '..' not in v and v.startswith(('images/','audio/')) and (stage/v).is_file()
   el['src']=base+v
  for el in root.select('a[target="_blank"]'):el['rel']='noopener noreferrer'
  assert not root.select('script,iframe,form,object,input,embed,[onload],[onclick]')
  for el in root.find_all(True):
   assert all(not attr.lower().startswith('on') for attr in el.attrs)
   if el.has_attr('href'):assert el['href'].startswith(('#','https://','http://'))
  assert len(root.select('.dialogue-line'))==8 and len(root.select('details'))==8
  meta=old.split('</style>')[-1].split('</head>')[0].strip()
  assert 'hreflang' in meta and 'four-language-toolbar' in meta
  if '<style' in meta:raise ValueError(meta[:80])
  addon=old[old.index('<script data-cpa-four-language-toolbar-script'):old.index('</body>')]
  assert '<script data-cpa-legal-notice-script' in addon
  desc=translate(unique[40],lang)
  markup='<!doctype html>\n<html lang="'+lang+'">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<meta name="theme-color" content="#142d35">\n<title>'+titles[i]+'</title>\n<meta name="description" content="'+escape(desc,quote=True)+'">\n'
  markup+='<meta property="og:image" content="https://'+('cn.globalprotectionwall.com' if i==1 else 'jerryzuhow77.github.io')+base+'images/tainan-case-home-hero.webp">\n'
  markup+='<link rel="stylesheet" href="'+base+'theatre.css">\n'+meta+'\n<link rel="stylesheet" href="'+base+'reading.css?v=14a">\n</head>\n<body>\n'
  markup+='<noscript><style>.opening-curtain,.reading-note,.soundtrack-control,.mobile-reading-nav,.director-console{display:none!important}.cinematic-theatre{height:auto}.dialogue-list{display:block!important}.dialogue-cast,.game-dialogue-live{display:none}</style></noscript>\n'
  markup+=str(root).replace('</section>','</section>\n').replace('</article>','</article>\n')+'\n'
  markup+='<script src="'+prefix+'assets/vendor/gsap-3.13.0.min.js"></script>\n<script src="'+base+'performance.js?v=14a"></script>\n'+addon+'</body>\n</html>\n'
  assert not any(z in markup for z in ['chatgpt.site','@gmail.com','/auth/','/api/','gemini_music','/v14/v14-locales.js'])
  dest=out/path;dest.parent.mkdir(exist_ok=True,parents=True);dest.write_bytes(markup.encode())
  print(lang,len(markup),len(root.select('.chapter')))
 for index,p in enumerate(pages):
  s=(src/p).read_bytes().decode()
  for n in [[0,1],[2],[3]][index]:
   assert s.count(oldact[n])+s.count(actions[n])==1
   s=s.replace(oldact[n],actions[n])
  (out/p).parent.mkdir(exist_ok=True,parents=True);(out/p).write_bytes(s.encode())
if __name__=='__main__':generate()
