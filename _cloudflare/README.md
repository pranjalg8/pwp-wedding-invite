# Utsav on paridhi-weds-pranjal.pages.dev

Keep GitHub Pages redirects separate. Deploy only from a clean checkout matching GitHub main HEAD.
Run python3 _cloudflare/deploy.py from the repository root with blake3 installed to inspect the target.
The cf manifest requires all asset hashes to exist on Pages first. Stage new assets from the same Git commit before promotion.
The two Kesariya files stay on Pages, referenced by their existing asset IDs in audio.json.
To promote, pass --replace followed by the current production deployment URL. Check the canonical deployment SHA and all six routes after publishing.
