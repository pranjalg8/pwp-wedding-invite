"""Build the Pranjal domain from Git HEAD. Preserve the older Paridhi routes."""
import base64, json, subprocess, sys
from pathlib import Path
from blake3 import blake3

def run(*args):
    return subprocess.check_output(args, text=True).strip()

project = 'pranjal-weds-paridhi'
sha = run('git', 'rev-parse', 'HEAD')
prefix = '_cloudflare/site/'
def read(path):
    return subprocess.check_output(['git', 'show', sha+':_cloudflare/'+path])

files = json.loads(read('pranjal-legacy.json'))
chorus = '/utsav-assets/art/kesariya-chorus.mp3'
files[chorus] = json.loads(read('audio.json'))[chorus]
stage = Path(sys.argv[1])
wedding_art = {f'/utsav-assets/art/{name}' for name in (
    'ganapati.svg', 'shehnai.webp', 'arrival.webp', 'motor.webp'
)}
for name in run('git','ls-tree','-r','--name-only',sha,prefix).splitlines():
    key = '/' + name[len(prefix):]
    if key == '/utsav-assets/art/kolkata.webp' or key.startswith('/utsav-reception-') or key == '/_redirects':
        continue
    content = read('site'+key)
    if key.startswith('/utsav-assets/utsav.'):
        key = key.replace('/utsav.', '/pranjal.')
    elif key in files:
        continue
    elif key.endswith('-pranjal/index.html'):
        content = content.replace(b'/utsav-assets/utsav.', b'/utsav-assets/pranjal.')
    files[key] = blake3(base64.b64encode(content)+Path(key).suffix[1:].encode()).hexdigest()[:32]
    if key in wedding_art or key.startswith(('/utsav-assets/pranjal.', '/utsav-assets/arrival.')) or key.endswith('-pranjal/index.html') or key=='/index.html':
        dest = stage/key[1:]
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(content)

if len(sys.argv)==2:
    sys.exit()
if run('git','status','--porcelain') or run('git','ls-remote','origin','refs/heads/main').split()[0]!=sha:
    raise SystemExit('Expected clean GitHub main HEAD')
active=json.loads(run('cf','pages','get',project))['canonical_deployment']['url']
if sys.argv[2:]!=['--replace',active]:
    raise SystemExit('Production changed')
result=json.loads(run('cf','pages','deployments','create',project,'--branch','main','--commit-hash',sha,'--manifest',json.dumps(files),'--redirects',prefix+'_redirects'))
print(result['url'])
