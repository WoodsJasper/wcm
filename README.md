# West Coast Motors

A private, interactive demonstration of a dealership in Dalry, Ayrshire. The catalogue contains 15 vehicles with eight listing photographs each. Stock, availability and prices are a snapshot. Use fictitious details throughout.

## A two-minute tour

1. Open the hosted site or double-click **West Coast Motors.html** in the supplied Deliverables folder. A full desktop browser works best for the single-file copy. On a phone, use the hosted version.
2. Choose the **Peugeot 206 GTi 180**. Enter **Cinema view** and swipe through the camera angles to see the decals and interior. The car selector changes cars. The arrows beside Play change the camera. Press Escape to leave Cinema view.
3. Choose **All cars**, set a budget, save two cars and compare them. Open the Golf R and change the deposit or term to see the monthly illustration update.
4. Simulate the £250 reservation using the sample details. Copy the reference, then open **Dealer desk** from the footer in the same browser. Open the reservation and release it. Return to the car to check its availability.
5. In the desk, try changing a price or moving an enquiry through the pipeline. Reset the demo when finished.

Direct routes include `#/showroom/7921047` for the Peugeot, `#/cars` for the catalogue, `#/car/8430836` for the Golf R and `#/desk` for the dealer view.

## The vehicles and building

The [Dalry floor plan](Dalry%20showroom%20map.svg) and [walk-through notes](Dalry%20showroom%20map.md) distinguish observed details from estimates. The stage recreates the aisle, parked cars, wall finishes, signage and roof structure in Three.js. Dimensions, lighting and the featured car's position are artistic estimates.

The 911 Carrera S, 206 GTi 180 WRC replica, Golf R and Defender 110 each use seven views of the advertised car. A short sequence combines photographic detail shots with camera motion over textured geometry. Relative depth inferred from the exterior photographs lets the camera move a little while preserving the actual paint, wheels and graphics. This limits the view to photographed angles. Some edges and shadows can look imperfect. A freely rotatable model would require more capture.

The stage pauses off screen and supports reduced motion. Devices without WebGL use the listing photographs. The separate 41-second silent MP4 was captured from the same scene. The website does not download that movie.

## Run and edit

Use Node.js 22 or later and pnpm from the project root.

```sh
pnpm install --frozen-lockfile
node build.mjs
node serve.mjs
```

Open [the local showroom](http://127.0.0.1:4317/). Rebuild after editing. Only the contents of `dist/` are served. In a second terminal, with Google Chrome installed, run the checks and optionally make the standalone file.

```sh
mkdir -p Deliverables
node offline.mjs "Deliverables/West Coast Motors.html"
WCM_OFFLINE="Deliverables/West Coast Motors.html" node test.mjs
```

With the local server running and FFmpeg on PATH, `node render-film.mjs` renders the MP4 again. Set the FFMPEG environment variable to use a specific executable. The renderer replaces the film in Deliverables.

| Change | Files |
| --- | --- |
| Stock, specifications and photo galleries | `src/stock.js`, `public/cars/` |
| Camera moves, showroom geometry, scale | `src/stage.js`, `src/modelInfo.js` |
| Calibrated shots, depth data, textures | `src/shots.json`, `src/geometry.json`, `public/shots/` |
| Selection, swipes, playback | `src/Showroom.jsx`, `src/showroom.css` |
| Search, comparison, car pages | `src/Inventory.jsx`, `src/Vehicle.jsx` |
| Buyer forms, dealer view and local state | `src/Journey.jsx`, `src/Desk.jsx`, `src/main.jsx` |

[Stock sources](STOCK-SOURCES.md), [editorial photography](PHOTOGRAPHY.md) and [shot credits](public/credits.txt) identify the assets. The source package includes the prepared scene data, so no model download or inference service is needed to build or run the site.

## What is live

The optional distance check sends a postcode district to [Postcodes.io](https://postcodes.io/) and estimates straight-line distance. Calling, emailing, opening directions and following Instagram links launch real external services. These actions require connectivity. The showroom, catalogue, forms and desk can work offline in the standalone file.

Enquiries, appointments, valuation requests, illustrative finance, reservations, saved cars and dealer edits stay in this browser. The desk has no authentication. Hosted and standalone copies have separate browser storage. No transaction, credit search, lender submission, message, live booking or dealer inventory sync takes place.

Before any customer launch, confirm the dealer's stock and media rights, terms and finance disclosures. Add access controls, a shared server-side database with exclusive reservations, data retention controls, payment and messaging providers, approved finance and [Autotrader Connect](https://www.autotrader.co.uk/partners/retailer/platform/autotrader-connect) access, monitoring and recovery procedures. The private demo should never collect customer data.

## Verification

The browser checks cover the inventory, galleries, comparison, finance, reservation, release, cross-tab updates and 55 page and width combinations from 320 to 1,536 pixels. An independent Chrome review also exercised the single-file version with WebGL enabled and disabled. Physical phones and Safari remain unverified.

The [project plan](Showroom%20plan.md) records eight completed work items. Peak simultaneous helpers numbered three, alongside the lead.
