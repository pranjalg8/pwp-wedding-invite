# Utsav on paridhi-weds-pranjal.pages.dev

Keep GitHub Pages redirects separate. Deploy only from a clean checkout matching GitHub main HEAD.
Run python3 _cloudflare/deploy.py from the repository root with blake3 installed to inspect the target.
The cf manifest requires all asset hashes to exist on Pages first. Stage new assets from the same Git commit before promotion.
Cloudflare references both Kesariya files by their existing asset IDs in audio.json.
To promote, pass --replace followed by the current production deployment URL. Check the canonical deployment SHA and all six routes after publishing.

Kolkata and wedding pages share the arrival script, stylesheet and car. The lakeside art is specific to Kolkata. For the original pwp-invite project, run `python3 _cloudflare/stage_original.py <empty-directory>` from the repository root. Merge those five staged files with the existing original site manifest, retaining all other pages, assets and neutral roots. The staged overlay alone is not a full site. For pranjal-weds-paridhi use the renamed files produced by `python3 _cloudflare/pranjal.py <empty-directory>`. The site directory covers paridhi-weds-pranjal with the existing audio manifest.

The Pranjal staging script adds one project-specific redirect for the shared Kesariya chorus path used by all three Pranjal-first invitations. The matching audio ID is available only in the Paridhi project. Keep that redirect out of the shared rules to avoid a loop.

## GitHub Pages backup

GitHub Pages serves the repository root on main with .nojekyll. The seven
utsav-{event}-{side}/index.html entry points are generated. Edit the originals
in _cloudflare/site and run `python3 _cloudflare/github_pages.py` before
committing. Include the generated HTML in the same commit. Run
`python3 _cloudflare/github_pages.py --check` for a read-only comparison.
Both Utsav release scripts run this check before staging or publishing.

The backup links use relative URLs to the same scripts, styles, photos and
artwork on GitHub Pages. The Pranjal chorus is served locally from
utsav-assets/art on GitHub, while Cloudflare retains the original audio IDs.
Both hosts use the same RSVP handlers. Leave legacy redirects in place.
Verify the seven direct URLs under https://pranjalg8.github.io/pwp-wedding-invite/
after the Pages build, including both language modes on wedding pages.
