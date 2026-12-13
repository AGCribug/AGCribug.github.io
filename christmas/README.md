# Aurora Noël on this site

During the site's Christmas season, Aurora Noël replaces the home carousel in all three languages. The normal carousel resumes when the season ends. The former standalone Christmas pages have been removed.

Replace photo-01.jpg, photo-02.png, photo-03.png and photo-04.png in [images/christmas](../images/christmas/) to change the four framed pictures on the tree. Keep each filename and format to replace a picture without rebuilding. They are initially copies of the homepage carousel in the same order.

## Upstream and attribution

Aurora Noël by 65kun. The static distribution in aurora-noel/ was built from upstream commit c26008fa3d623ae660e9028824f6f8384442657f. Code is MIT. The original wishes, listed art, and soundtrack are CC BY 4.0. Bundled fonts, Three.js, MediaPipe and the hand model retain their upstream licenses. [Project](https://github.com/65kun/gesture-controlled-christmas-tree) · [Licenses and notices](aurora-noel/licenses/NOTICE.txt) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

This site's adaptations are recorded in [aurora-site.patch](aurora-site.patch). The embed receives its language in the URL, starts music only if enabled by the visitor, and hides the original hero heading, greeting, and countdown. The tree carries four site photo ornaments in both renderers. The winter cabin art loads from images/christmas/aurora-fireplace.webp and aurora-fireplace-portrait.webp for landscape and portrait stages respectively. The fire and snowfall in the window use artwork-specific coordinates in siteBackdrop.ts. The homepage links directly to the credits page, which lists the site's changes.

To rebuild, check out the pinned upstream revision in a separate directory and run `git apply --unidiff-zero /path/to/aurora-site.patch` from its root. Then run `npm ci`, `npm test` and `npm run build` inside Aurora-Noel. Replace the contents of aurora-noel/ with the resulting dist/ so the licenses travel with the app and obsolete hashed assets are removed.
