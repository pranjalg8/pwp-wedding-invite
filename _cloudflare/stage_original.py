"""Stage the original Kolkata invitation overlay at HEAD without publishing."""
from pathlib import Path
import subprocess
import sys

def stage(target):
    sha = subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip()
    shared = ('arrival.css', 'arrival.js', 'art/kolkata.webp', 'art/motor.webp')
    paths = {'invite-pwp-reception/index.html': 'pwp-invite'}
    paths.update({'utsav-assets/' + path: 'site' for path in shared})
    for key, source in paths.items():
        dest = target / key
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(subprocess.check_output(
            ['git', 'show', f'{sha}:_cloudflare/{source}/{key}']))
    print(f'Staged {len(paths)} files from {sha}. Preserve the remaining original site manifest.')

if __name__ == '__main__':
    stage(Path(sys.argv[1]))
