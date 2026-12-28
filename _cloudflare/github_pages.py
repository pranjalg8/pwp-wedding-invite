"""Generate the seven direct GitHub Pages entry points from the Utsav release."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "_cloudflare" / "site"
ROUTES = [
    f"utsav-{card}-{side}"
    for side in ("paridhi", "pranjal")
    for card in ("tilak", "haldi", "wedding")
] + ["utsav-reception-paridhi"]


class ResourceCheck(HTMLParser):
    def __init__(self, route):
        super().__init__()
        self.route = route

    def handle_starttag(self, tag, attrs):
        for attr, value in attrs:
            if not value or attr not in ("src", "poster", "href"):
                continue
            url = urlsplit(value)
            if url.netloc:
                if url.hostname and url.hostname.endswith(".pages.dev"):
                    raise ValueError(f"{self.route} depends on Cloudflare: {value}")
                continue
            if not url.path:
                continue
            asset = (ROOT / self.route / url.path).resolve()
            if ROOT not in asset.parents or not asset.is_file():
                raise ValueError(f"{self.route} invalid resource: {value}")


def render(route):
    # GitHub serves the repository under /pwp-wedding-invite/. Stay relative
    # so fragments and the guest URL work even on a different project prefix.
    source = (SITE / route / "index.html").read_text(encoding="utf-8")
    source = source.replace('/utsav-assets/art/kesariya-chorus.mp3',
                            '../utsav-assets/art/kesariya-chorus.mp3')
    for directory in ("utsav-assets", "garden-assets"):
        source = source.replace(f'"/{directory}/', f'"../_cloudflare/site/{directory}/')
    if route == "utsav-reception-paridhi":
        for asset in ("reception.js", "musicians.png"):
            source = source.replace(f'src="{asset}', f'src="../_cloudflare/site/{route}/{asset}')
    ResourceCheck(route).feed(source)
    return source.encode("utf-8")


def build(check):
    if not (ROOT / ".nojekyll").is_file():
        raise SystemExit("GitHub Pages needs .nojekyll to serve _cloudflare/site")
    stale = []
    for route in ROUTES:
        html = render(route)
        dest = ROOT / route / "index.html"
        if check:
            if not dest.is_file() or dest.read_bytes() != html:
                stale.append(route)
        else:
            dest.parent.mkdir(exist_ok=True)
            dest.write_bytes(html)
    if stale:
        raise SystemExit("Run python3 _cloudflare/github_pages.py and commit updated pages: "
                         + ", ".join(stale))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check for drift without writing")
    build(parser.parse_args().check)
