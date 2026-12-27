# FoodPrint

[Open the demo](https://leungchengwei.github.io/foodprint-web/) · [Print sample labels](https://leungchengwei.github.io/foodprint-web/#samples)

FoodPrint is a mobile-first, English-language prototype for exploring how people interpret climate grades when shopping. It has 32 sample packs across eight categories. All product values and category bands are illustrative. The demo does not measure the real footprint, nutritional quality or safety of a product.

## Using the prototype

* Open Products to browse or search. Try Oat Crackers with Rye Crackers for the same grade with different values, or Oat Milk with Whole Milk for two grades on the same scale.
* Try Corn Chips for a product with no grade. Compare a drink to crackers to see the cross-category warning.
* For camera tests, print the sample labels or show them on another screen. Allow camera access on HTTPS or localhost. Photograph one label at a time. Upload accepts JPEG, PNG or WebP up to 15 MB per file. A second photo is optional.
* Food label mode first checks for a barcode, then uses English OCR to suggest catalogue entries for confirmation. A product name or sample code is necessary. Ingredient or nutrition text alone may be insufficient. Barcode mode skips OCR. The demo codes have no retail use.
* The browser handles photographs locally. No analytics, remote OCR, accounts or secret keys are required. The app stores only recent product IDs and the active comparison in session storage. Reloading keeps these selections, but not camera photos. The static host receives normal web requests for pages and files.

## Development and verification

Use Node.js 24 and npm. Run `npm ci` followed by `npm run dev`. Vite prepares a local copy of the OCR assets when it starts. Run `npm run lint`, `npm test` and `npm run build` before publishing. Run `npm run preview` to serve the production build on 127.0.0.1:4173. In a second terminal run `npx playwright install chromium firefox webkit` then `npm run e2e`. Set SITE to an HTTPS deployment with a trailing slash to test that copy instead.

The Pages workflow validates changes to main and publishes only dist. Hash routes allow deep links on static hosting. To roll back, revert the unwanted commit and deploy again. Never place credentials, real participant records or unpublished datasets in this repository.

## Architecture

The catalogue in src/catalog.ts owns product identity, reference groups, fixed units, comparison constraints and example thresholds. src/reader.ts runs local recognition. A future service can replace sample lookups with verified product records containing a reference group, unit, footprint, grade, method and uncertainty. Ingredient decomposition, proportion estimation, inventory mapping and life cycle assessment belong on a server with separate access controls. This prototype has no live calculation endpoint.

## Assets and credits

Custom packaging illustrations and the FoodPrint leaf mark are provided for this demonstration. The displayed example product names and designs do not imply endorsement. No research product photos are included.

* [Lucide](https://github.com/lucide-icons/lucide) provides interface icons under ISC and MIT terms.
* [Fontsource](https://github.com/fontsource/fontsource) distributes DM Sans and Manrope under the SIL Open Font License.
* [ZXing JS](https://github.com/zxing-js/library) decodes barcodes. [Tesseract.js](https://github.com/naptha/tesseract.js), its core, and [English language data](https://github.com/naptha/tessdata) support local reading.
* The build collects dependency notices in licenses.txt next to the deployed site.
