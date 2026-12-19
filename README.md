# West Coast Motors

A private demonstration of West Coast Motors in Dalry, Ayrshire. The 15 selected cars are a snapshot. On 19 December 2026 their advertised years, mileages and prices matched the dealer’s listings. Confirm availability and terms with the dealer. Use fictitious details in the demo.

## A two-minute tour

1. Open the hosted site or double-click **West Coast Motors.html** in the supplied Deliverables folder. A full desktop browser works best for the single-file copy. On a phone, use the hosted version.
2. The showroom opens on the **Peugeot 206 GTi 180 WRC replica**. Choose **Watch film** for the 20-second night shoot. Use the player controls for sound or seeking. Press Escape to return. Switch cars with the selector, a swipe or the arrow keys.
3. Under **Our cars**, select **Porsche 911 Carrera 4 GTS**. The full-screen narrated film leads into 83 original dealer photographs. The first viewing is uninterrupted. **Replay film** reveals playback controls. **Reserve for £250** and **Request a call back** open the dealer's live pages for this car. The other reservation forms are local simulations.
4. Choose **Our cars**, set a budget, save two cars and compare them. Open the Golf R and change the deposit or term to see the monthly illustration update.
5. Simulate the £250 reservation using the sample details. Copy the reference, then open **Dealer desk** from the footer in the same browser. Open the reservation and release it. Return to the car to check its availability.
6. In the desk, try changing a price or moving an enquiry through the pipeline. Reset the demo when finished.

Direct routes include `#/showroom/7921047` for the Peugeot, `#/cars` for the catalogue, `#/car/8430836` for the Golf R and `#/desk` for the dealer view.

## The vehicles and building

The GTS route is `#/car/8071690`. Its 1080p web film is encoded from the new native master for AF67 ZVL, preserving the AAC mix. The dealer gallery is organised in `src/gtsGallery.js`. Use the GTS privately until audio rights are cleared. All catalogue covers use dealer photographs.

The [Dalry floor plan](Dalry%20showroom%20map.svg) and [walk-through notes](Dalry%20showroom%20map.md) distinguish observed details from estimates. The animated set places one stationary car in the centre of the empty building. The masonry, steel posts, roof pitch, shutters, white strips and entrance take their cues from the dealer’s two Instagram posts. The room size, hidden details, reception furniture, lighting and camera positions are estimates. The logo is the West Coast Motors profile artwork.

- The Peugeot’s Blender scene uses the [dealer photographs](https://www.wcmotors.co.uk/used-peugeot-206-west-kilbride-ayrshire-7921047) and reference models for proportions. It recreates the wide arches, rally livery, roof scoop and rear wing.
- [Porsche 911 Carrera S](studio/porsche/README.md) uses a licensed Carrera 4S base with different wheels, brakes, lamps, plates, badges and side script. The width of the rear arches is approximate.
- [Volkswagen Golf R](studio/golf/README.md) adapts a Golf 7 shell. Some Mk7.5 R bumper contours, panels and lights differ from the advertised car.
- [Land Rover Defender 110](studio/defender/README.md) uses a licensed 110 base with bronze finish, roof lip, dark wheels, badges and trim matched to the dealer photographs.

Use the listing images to inspect equipment, condition and fine detail. The film assets are exterior visualisations. They cannot establish a vehicle’s physical dimensions or condition. The standalone models have no opening doors or articulated suspension. The studio supplies reflections and shadows, so a GLB viewer with different lighting will give a different result.

The Peugeot uses one silent 12-second widescreen camera loop on desktop and mobile. **Watch film** opens a separate 1080p H.264 edit with ten shots at 24 fps and optional synthesised engine audio. The Porsche, Golf and Defender retain their 28-second silent orbits at 30 fps, with separate landscape and portrait versions. Posters support reduced motion and autoplay restrictions. The browser plays video without loading 3D models. The standalone HTML embeds the media and creates local playback URLs on demand.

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

The site builds from the supplied media. The editable Peugeot scene and camera preset are in the local `Deliverables/7921047/` folder. Update the silent loop and poster in `public/films/7921047.mp4` and `7921047.webp`, and the full edit in `7921047-ignition.mp4`. The earlier Three.js Peugeot renderer would overwrite the new loop.

For the three older orbits, use Google Chrome with WebGL 2 hardware acceleration and FFmpeg with libx264. Set `FFMPEG` to override the executable. These commands replace the corresponding movies and posters in `public/films/`. Landscape rendering also writes GLBs into `Deliverables/3D models/`.

```sh
node studio/render.mjs film porsche golf defender
node studio/render.mjs portrait porsche golf defender
node build.mjs
```

Keep the model READMEs and `public/credits.txt` with the assets. The original and adapted Porsche models are licensed under CC BY-SA 4.0. The Golf and Defender donors are CC BY 4.0. Check permissions for the Peugeot references, photographs, logos and third-party marks before distributing.

| Change | Files |
| --- | --- |
| Stock, adverts and photographs | `src/stock.js`, `src/officialListings.json`, `src/peugeotGallery.js`, `public/cars/` |
| Peugeot film and model | `studio/blender/peugeot/`, `Deliverables/7921047/` |
| Earlier 3D vehicle assembly | `studio/<car>/car.js`, with per-car README |
| Orbit room, lighting, reflections, shadows | `studio/dalry.js`, `studio/soft-shadows.js` |
| Orbit camera path, lens effects, encoding | `studio/director.js`, `studio/optics.js`, `studio/render.mjs` |
| Gallery provenance and experimental photogrammetry | `studio/photo-references.json`, `studio/reconstruct.swift` |
| Selection, swipes, playback | `src/Showroom.jsx`, `src/showroom.css`, `src/modelInfo.js` |
| Search, comparison, car pages | `src/Inventory.jsx`, `src/Vehicle.jsx` |
| Buyer forms, dealer view and local state | `src/Journey.jsx`, `src/Desk.jsx`, `src/main.jsx` |

[Original eight-photo gallery sources](STOCK-SOURCES.md), [editorial photography](PHOTOGRAPHY.md) and [shot credits](public/credits.txt) identify the assets. The source package includes the prepared scene data, so no model download or inference service is needed to build or run the site.

## What is live

The optional distance check sends a postcode district to [Postcodes.io](https://postcodes.io/) and estimates straight-line distance. Telephone, email, directions, Instagram and dealer links open external services. These actions require connectivity. The showroom, catalogue, forms and desk can work offline in the standalone file.

The GTS reservation and callback links open the dealer’s live pages. In the demo itself, enquiries, appointments, valuation requests, illustrative finance, reservations, saved cars and dealer edits stay in this browser. The desk has no authentication. Hosted and standalone copies have separate browser storage. No transaction, credit search, lender submission, message, live booking or dealer inventory sync takes place.

Before any customer launch, confirm the dealer's stock and media rights, terms and finance disclosures. Add access controls, a shared server-side database with exclusive reservations, data retention controls, payment and messaging providers, approved finance and [Autotrader Connect](https://www.autotrader.co.uk/partners/retailer/platform/autotrader-connect) access, monitoring and recovery procedures. The private demo should never collect customer data.
