# Aurora Noël on this site

The seasonal home greeting links to /sc/Christmas, /tc/Christmas or /en/Christmas. Direct links can be opened year-round. Each route has a GitHub Pages directory entry and uses the same site navigation and news-detail shell.

To replace the album photos, add your images to the site's images directory and update the paths and the three descriptions in [js/christmas-photos.js](../js/christmas-photos.js). The album uses the photos in the order in that file.

## Upstream and attribution

Aurora Noël by 65kun. The static distribution in aurora-noel/ was built from upstream commit c26008fa3d623ae660e9028824f6f8384442657f. Code is MIT. The original wishes, listed art, and soundtrack are CC BY 4.0. Bundled fonts, Three.js, MediaPipe and the hand model retain their upstream licenses. [Project](https://github.com/65kun/gesture-controlled-christmas-tree) · [Licenses and notices](aurora-noel/licenses/NOTICE.txt) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

This site's adaptations are recorded in [aurora-site.patch](aurora-site.patch). The embed receives its language in the URL, starts music only if enabled by the visitor, and hides the original hero heading, greeting, and countdown. The host page supplies the album and visible attribution.

To rebuild, check out the pinned upstream revision in a separate directory, apply aurora-site.patch from the upstream repository root, then run npm ci, npm test and npm run build inside Aurora-Noel. Replace the contents of aurora-noel/ with the resulting dist/ so that obsolete hashed assets are removed and the licenses travel with the app.
