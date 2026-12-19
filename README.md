# West Coast Motors

A private, interactive demonstration of a dealership in Dalry, Ayrshire. The catalogue contains 15 vehicles with eight listing photographs each. Stock, availability and prices are a snapshot. Use fictitious details throughout.

## A two-minute tour

1. Open the hosted site or double-click **West Coast Motors.html** in the supplied Deliverables folder. A full desktop browser works best for the single-file copy. On a phone, use the hosted version.
2. Choose the **Peugeot 206 GTi 180**. Enter **Cinema view** to see the entire camera move. Use the car selector, swipe left or right, or use the arrow keys to change cars. Play and pause work in both modes. Press Escape to leave Cinema view. Choose **View car** for the original gallery.
3. Choose **All cars**, set a budget, save two cars and compare them. Open the Golf R and change the deposit or term to see the monthly illustration update.
4. Simulate the £250 reservation using the sample details. Copy the reference, then open **Dealer desk** from the footer in the same browser. Open the reservation and release it. Return to the car to check its availability.
5. In the desk, try changing a price or moving an enquiry through the pipeline. Reset the demo when finished.

Direct routes include `#/showroom/7921047` for the Peugeot, `#/cars` for the catalogue, `#/car/8430836` for the Golf R and `#/desk` for the dealer view.

## The vehicles and building

The [Dalry floor plan](Dalry%20showroom%20map.svg) and [walk-through notes](Dalry%20showroom%20map.md) distinguish observed details from estimates. The animated set places one stationary car in the centre of the empty building. The masonry, steel posts, roof pitch, shutters, white strips and entrance take their cues from the dealer’s two Instagram posts. The room size, hidden details, reception furniture, lighting and camera positions are estimates. The logo is the West Coast Motors profile artwork.

Each film is one continuous 28-second camera orbit. The four original still sets provided 131 references, including detail views and interiors. Apple Object Capture was tested on each exterior set. The changing reflections, gaps in viewpoints and amount of visible ground left distortions in the reconstructed shells. The raw scans are retained for comparison only.

- [Peugeot 206 GTi 180](studio/peugeot/README.md) uses original cross sections, hand-drawn asymmetrical livery, two lamp references, twin wing and simplified competition cabin.
- [Porsche 911 Carrera S](studio/porsche/README.md) uses a licensed Carrera 4S base with different wheels, brakes, lamps, plates, badges and side script. The width of the rear arches is approximate.
- [Volkswagen Golf R](studio/golf/README.md) adapts a Golf 7 shell. Some Mk7.5 R bumper contours, panels and lights differ from the advertised car.
- [Land Rover Defender 110](studio/defender/README.md) uses a licensed 110 base with bronze finish, roof lip, dark wheels, badges and trim matched to the dealer photographs.

Use the listing images to inspect equipment, condition and fine detail. The film assets are exterior visualisations. They cannot establish a vehicle’s physical dimensions or condition. The standalone models have no opening doors or articulated suspension. The studio supplies reflections and shadows, so a GLB viewer with different lighting will give a different result.

The hosted site plays the selected silent H.264 file inline. The desktop master is 1,728 × 1,080 and the portrait version is independently framed at 864 × 1,296. Both run at 30 frames per second. Each has a matching poster for browsers that limit autoplay or request reduced motion. Playback pauses off screen and when the tab is hidden. The app uses the browser’s video player and never loads the 3D files. The offline HTML embeds the films and decodes them into local video URLs on demand.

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

## Render and export

The website builds directly from the supplied files. To change the cars or scene, first install Google Chrome and FFmpeg with libx264. Use a machine with WebGL 2 hardware acceleration and run these commands separately. Set the FFMPEG environment variable to choose a specific executable.

```sh
node studio/render.mjs test peugeot
node studio/render.mjs phoneTest peugeot
node studio/render.mjs film porsche peugeot golf defender
node studio/render.mjs portrait porsche peugeot golf defender
node build.mjs
```

The first two commands create eight preview frames in work/director. The film modes replace the corresponding movies and posters in public/films. Landscape also writes GLBs into Deliverables/3D models. Run `node studio/render.mjs export` to export just the cars. Keep each model’s README and public/credits.txt with the assets. The original and adapted Porsche model are licensed under CC BY-SA 4.0. The Golf and Defender donors are CC BY 4.0. Photographs, logos and third-party marks retain their separate rights.

| Change | Files |
| --- | --- |
| Stock, specifications and photo galleries | `src/stock.js`, `public/cars/` |
| 3D vehicle assembly | `studio/<car>/car.js`, with per-car README |
| Room, lighting, reflections, shadows | `studio/dalry.js`, `studio/soft-shadows.js` |
| Camera path, lens effects, encoding | `studio/director.js`, `studio/optics.js`, `studio/render.mjs` |
| Gallery provenance and experimental photogrammetry | `studio/photo-references.json`, `studio/reconstruct.swift` |
| Selection, swipes, playback | `src/Showroom.jsx`, `src/showroom.css`, `src/modelInfo.js` |
| Search, comparison, car pages | `src/Inventory.jsx`, `src/Vehicle.jsx` |
| Buyer forms, dealer view and local state | `src/Journey.jsx`, `src/Desk.jsx`, `src/main.jsx` |

[Stock sources](STOCK-SOURCES.md), [editorial photography](PHOTOGRAPHY.md) and [shot credits](public/credits.txt) identify the assets. The source package includes the prepared scene data, so no model download or inference service is needed to build or run the site.

## What is live

The optional distance check sends a postcode district to [Postcodes.io](https://postcodes.io/) and estimates straight-line distance. Calling, emailing, opening directions and following Instagram links launch real external services. These actions require connectivity. The showroom, catalogue, forms and desk can work offline in the standalone file.

Enquiries, appointments, valuation requests, illustrative finance, reservations, saved cars and dealer edits stay in this browser. The desk has no authentication. Hosted and standalone copies have separate browser storage. No transaction, credit search, lender submission, message, live booking or dealer inventory sync takes place.

Before any customer launch, confirm the dealer's stock and media rights, terms and finance disclosures. Add access controls, a shared server-side database with exclusive reservations, data retention controls, payment and messaging providers, approved finance and [Autotrader Connect](https://www.autotrader.co.uk/partners/retailer/platform/autotrader-connect) access, monitoring and recovery procedures. The private demo should never collect customer data.

## Verification

Automated Chrome checks cover all eight movies, playback controls, reduced motion, the inventory, galleries, comparison, finance, reservation, release, cross-tab updates and 55 route and width combinations from 320 to 1,536 pixels. Additional viewport checks cover short landscape phones. Physical phones and Safari remain unverified.

The [project plan](Showroom%20plan.md) describes the development and rendering stages. The production queue is in the local Deliverables folder.
