# Product photos

Photos here replace the SVG illustration for a product. Every photo must be
openly licensed (see `LICENSES` in `js/config.js`) and is shown with its credit.

## Accepting a submission

Players submit photos through the **"Submit a photo"** link in the game, which
opens the [photo issue form](../.github/ISSUE_TEMPLATE/photo.yml). Submitters
confirm that they took the photo and license it under CC BY 4.0.

1. Check the photo: right product, product is the main subject, no faces, and
   ideally no visible style or price tag (it would give away the answer).
2. Download the image from the issue, crop it to the product, and save it here
   as `photos/<product id or sku>.jpg`, around 1200px on the long side.
3. Add a `photo` field to the product in `js/data.js` or `js/jackets.js`:

   ```js
   photo: {
     file: "photos/103828.jpg",
     credit: "Jane Doe",
     license: "CC BY 4.0",
     source: "https://github.com/egosashimi/carhartt-guesser/issues/12",
   },
   ```

4. If the photo shows a different colorway than the entry's `color`, update
   `color` to match, since the game shows it as a hint.
5. Run `npm test` (it checks the file exists and the license is accepted),
   then close the issue with a thank-you.

The same entry can point at a photo from Wikimedia Commons or Flickr if its
license is in the accepted list. Use the photographer's name as `credit` and the
file page as `source`. Only use a photo if you're sure which product it shows.
