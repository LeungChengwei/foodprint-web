# FoodPrint

[Open FoodPrint](https://leungchengwei.github.io/foodprint-web/) · [Sample labels](https://leungchengwei.github.io/foodprint-web/#samples) · [Test kit](https://leungchengwei.github.io/foodprint-web/FoodPrint-labels.zip)

FoodPrint is an English-language prototype for comparing the environmental impact of packaged foods. It runs in the browser without an account. All products, label data, indicator values and rating bands are fictional. The tool does not certify foods, assess nutrition or run a life cycle assessment.

## Try it

1. Open **Upload a photo** and choose one English label, or separate photos of the ingredients and nutrition panel. You can also use the camera over HTTPS. Use **Try a sample label** to get started without a camera.
2. Crop or rotate the photo if needed. Select **Read label**. Review the ingredients, units, measurement basis and seven nutrient fields against the image. The original recognised text is available below.
3. Confirm a matching sample to view its grade. A single match requires compatible ingredients, a matching basis and at least six matching nutrition rows with no conflicting values. The reader does not identify products by barcode or name. A match is a suggestion, not proof of product identity. Unmatched labels receive no grade.
4. Choose two, three or four products in **Compare**. Scan one after the other, browse or reuse a recent sample. Select a grade for more detail. Use **From** and **To** to reverse a switch and examine trade-offs.

The downloadable kit contains 32 full labels, five special cases, expected results and instructions. Corn Chips intentionally has no grade. Reading clean test images does not establish accuracy on real packages. Small print, curves, reflections, dense columns and unusual layouts can shift or omit values. Verify the raw text and panel before confirming.

## How the demonstration works

- Product IDs preserve the original artwork and links. We adapted branded categories from [USDA FoodData Central](https://fdc.nal.usda.gov/faq/) into food types. Separate fields define the comparison group and likely substitutes. For example, plant-based and dairy milk have distinct food types and share a drinks comparison group.
- The four indicators draw on [Clark et al. (2022)](https://doi.org/10.1073/pnas.2120584119). Units follow the conventions for [food impacts](https://ourworldindata.org/grapher/land-use-per-kg-poore). Quantities are per 100 ml for milk drinks and per 100 g otherwise. All sample values, limits and cut-offs were selected for interface testing. They are not published ratings.
- For each indicator, divide the value by its group limit in src/data.ts, multiply by 100 and cap at 100. Average the four scaled scores with equal weights. Round to one decimal place before assigning grades. A starts at 0, B at 20, C at 40, D at 60 and E at 80. An incomplete indicator set has no grade. Category averages include all graded examples in the group.
- Comparisons across grade groups show a warning. Emissions differences and percentage changes use the starting product as the denominator. The distance analogy uses the [US EPA average tailpipe rate](https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle) of around 400 g CO₂ per mile and 1,609.344 metres per mile. It is a scale illustration only.
- English OCR uses Tesseract.js, with the worker, language data and engine served from the same site. Photos and edits stay in memory. Recent and selected demo IDs use session storage. The site has no model credentials or paid inference calls.
- src/label.ts defines an interface for future ingredient decomposition, proportion estimation, inventory mapping, assessment and grading. The live scientific pipeline is outside this release.

## Run and check locally

Use Node.js 24, npm and the unzip command on macOS or Linux.

```sh
npm ci
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

In another terminal, install the test browsers once and run the browser suite.

```sh
npx playwright install chromium firefox webkit
npm run e2e
```

Set SITE to the deployment URL, including the trailing slash, to test the published site. The camera simulation uses Chromium. Camera denial and image upload are covered in all three browser engines. A real phone check is still recommended before fieldwork.

Vite runs prepare.mjs to copy OCR assets and licences and unpack the 32 sample images from the test kit. The Pages workflow checks and builds the app when main changes. Relative asset paths and hash navigation support the project URL and direct page refreshes.
