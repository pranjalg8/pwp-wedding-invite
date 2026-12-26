# Utsav on paridhi-weds-pranjal.pages.dev

Keep GitHub Pages redirects separate. Deploy only from a clean checkout matching GitHub main HEAD.
Run python3 _cloudflare/deploy.py from the repository root with blake3 installed to inspect the target.
The cf manifest requires all asset hashes to exist on Pages first. Stage new assets from the same Git commit before promotion.
The two Kesariya files stay on Pages, referenced by their existing asset IDs in audio.json.
To promote, pass --replace followed by the current production deployment URL. Check the canonical deployment SHA and all six routes after publishing.

Kolkata and wedding pages share the arrival script, stylesheet and car. The lakeside art is specific to Kolkata. For the original pwp-invite project, run `python3 _cloudflare/stage_original.py <empty-directory>` from the repository root. Merge those five staged files with the existing original site manifest, retaining all other pages, assets and neutral roots. The staged overlay alone is not a full site. For pranjal-weds-paridhi use the renamed files produced by `python3 _cloudflare/pranjal.py <empty-directory>`. The site directory covers paridhi-weds-pranjal with the existing audio manifest.

The Pranjal staging script adds one project-specific redirect for the shared Kesariya chorus path used by all three Pranjal-first invitations. The matching audio ID is available only in the Paridhi project. Keep that redirect out of the shared rules to avoid a loop.
