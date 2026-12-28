"""Publish only the verified GitHub main HEAD. Needs cf and Python blake3."""
import json, subprocess, sys, base64
from pathlib import Path
from blake3 import blake3
def run(*args):
    return subprocess.check_output(args, text=True).strip()
def check_head():
    if run('git','status','--porcelain') or run('git','ls-remote','origin','refs/heads/main').split()[0]!=sha:
        raise SystemExit('Expected clean checkout at GitHub main HEAD')
subprocess.run([sys.executable, "_cloudflare/github_pages.py", "--check"], check=True)
sha=run('git','rev-parse','HEAD')
check_head()
project='paridhi-weds-pranjal'
prefix='_cloudflare/site/'
files=json.loads(run('git','show',sha+':_cloudflare/audio.json'))
for name in run('git','ls-tree','-r','--name-only',sha,prefix).splitlines():
    if name==prefix+'_redirects': continue
    content=subprocess.check_output(['git','show',sha+':'+name])
    files['/'+name[len(prefix):]]=blake3(base64.b64encode(content)+Path(name).suffix[1:].encode()).hexdigest()[:32]
active=json.loads(run('cf','pages','get',project))['canonical_deployment']['url']
print(sha,active,len(files))
if len(sys.argv)==1: sys.exit()
if sys.argv[1:]!=['--replace',active]: raise SystemExit('Production changed or incorrect URL')
check_head()
result=json.loads(run('cf','pages','deployments','create',project,'--branch','main','--commit-hash',sha,'--manifest',json.dumps(files),'--redirects',prefix+'_redirects'))
print(result['url'])
