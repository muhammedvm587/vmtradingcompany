# VM Trading Company

The VM Trading Company grocery storefront for 5th Mile, Mananthavady. This is a static site served directly from `dist/`. The HTML, CSS, JavaScript, product photos, illustrations and fonts are included. There is no build step.

## Run locally

From the repository root, start a static server.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:3000/ in a browser. Serve `dist/` at the web root so the absolute asset paths resolve.

## Check the storefront

- Try previous, next and pause on the home page. With reduced motion enabled the highlights change only on request.
- Search for rice or പരിപ്പ്, filter by department, and reset an empty result.
- Select a product group to request wholesale prices. Use the pickup button to switch to pickup orders, which require a locality.
- Enter test details and review the message. Editing should retain the fields. The form only prepares text for WhatsApp. A visitor must open WhatsApp and send the message to contact the store.
- Test the mobile menu and the map toggle. The map loads from Google Maps only when opened.

## Edit and deploy

Store details and product groups are in `dist/index.html`. The highlight rotation, catalog and quote logic are in `dist/assets/market-motion.js`, `catalog.js` and `quote.js`. The bundled fonts use the licenses in `dist/fonts/`.

The original Sites project association and static directory are in `.openai/hosting.json`. Publishing the Sites project is separate from pushing this repository to GitHub.
