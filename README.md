# West Coast Motors

[View the public site](https://woodsjasper.github.io/wcm/)

GitHub Actions builds and deploys the contents of `dist/` to GitHub Pages on each push to `main`. The workflow uses the Pages URL, including the project path, for navigation, canonical links and the sitemap.

The dealership site uses the dealer’s own photography. The 19 December 2026 snapshot has 38 listings, 419 vehicle photographs and 80 customer handover photos. The eight further vehicles without matched photographs are available through the [dealer’s stock list](https://www.wcmotors.co.uk/used-cars).

## Launch checks

- Refresh prices, availability, deposit terms and galleries against the dealer system. Stock is a snapshot. Update `src/stock.js`, `src/stockExtra.js`, `src/officialListings.json` and the verified callback and reservation IDs together. Mark sold vehicles with `status: 'sold'` and remove expired images when appropriate. Rebuild and test after each change.
- Confirm that the dealership has permission to publish the photos and review excerpts on the new site, particularly identifiable customers and number plates. [Image sources](PHOTOGRAPHY.md) list the origins. Check the figure for the [sold gallery](https://www.wcmotors.co.uk/gallery.php) when updating.
- Keep the existing dealer service URLs accessible. Moving the new pages onto www.wcmotors.co.uk without routing the legacy journeys would break the links. Check the provider journeys from the final hostname before changing DNS.
- Check current disclosures, privacy details and the final payment and credit journeys with the dealership. Tests exercise local form validation and destinations only. They do not send leads, registrations, credit searches or payments.
- The default build emits noindex and disables crawling. For an approved release, set `WCM_PUBLIC_ORIGIN` to the final HTTPS origin during the build. The build generates canonical links, social metadata and a sitemap. Only serve the contents of `dist/`.

## Buyer journeys

| Page | Service |
| --- | --- |
| `/cars/`, `/saved/` | Search, sort, filter and compare. Only saved vehicle IDs persist in the browser. |
| `/car/8071690/` and other listings | Gallery, availability, email and dealer callback. 37 priced listings include the verified reservation link. The price-on-application car has an availability enquiry. |
| `/sell/` | Registration lookup through the dealer’s Quick Sale Scotland service using Auto Trader Valuations. A manual route is available. |
| `/part-exchange/` | The dealership’s vehicle-enquiry.co.uk form accepts the selected stock ID. |
| `/finance/` | Monthly budget search and links to the dealer’s on-vehicle finance sections. Credit application details go to the existing Codeweavers service. |
| `/customers/`, `/reviews/`, `/about/` | Handover gallery, review excerpts, staff portraits and links to current dealer services. |

## Local checks

Use Node 22 or later with pnpm. Google Chrome is needed for the browser tests.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm start
```

Open [the local site](http://127.0.0.1:4317/). The optional single-file review copy embeds the photos. Live provider links require internet access.

```sh
node offline.mjs "West Coast Motors.html"
WCM_OFFLINE="West Coast Motors.html" node test.mjs
```

## Archived showroom production

The notes below describe the earlier film version. The current dealership build excludes the film player, campaign imagery, studio renders and simulated transactions.

The original GTS route was `#/car/8071690`. Its 1080p web film is encoded from the new native master for AF67 ZVL, preserving the AAC mix. The dealer gallery is organised in `src/gtsGallery.js`. Use the GTS privately until audio rights are cleared. All catalogue covers use dealer photographs.

The [Dalry floor plan](Dalry%20showroom%20map.svg) and [walk-through notes](Dalry%20showroom%20map.md) distinguish observed details from estimates. The animated set places one stationary car in the centre of the empty building. The masonry, steel posts, roof pitch, shutters, white strips and entrance take their cues from the dealer’s two Instagram posts. The room size, hidden details, reception furniture, lighting and camera positions are estimates. The logo is the West Coast Motors profile artwork.

- The Peugeot’s Blender scene uses the [dealer photographs](https://www.wcmotors.co.uk/used-peugeot-206-west-kilbride-ayrshire-7921047) and reference models for proportions. It recreates the wide arches, rally livery, roof scoop and rear wing.
- [Porsche 911 Carrera S](studio/porsche/README.md) uses a licensed Carrera 4S base with different wheels, brakes, lamps, plates, badges and side script. The width of the rear arches is approximate.
- [Volkswagen Golf R](studio/golf/README.md) adapts a Golf 7 shell. Some Mk7.5 R bumper contours, panels and lights differ from the advertised car.
- [Land Rover Defender 110](studio/defender/README.md) uses a licensed 110 base with bronze finish, roof lip, dark wheels, badges and trim matched to the dealer photographs.

Use the listing images to inspect equipment, condition and fine detail. The film assets are exterior visualisations. They cannot establish a vehicle’s physical dimensions or condition. The standalone models have no opening doors or articulated suspension. The studio supplies reflections and shadows, so a GLB viewer with different lighting will give a different result.

The Peugeot uses one silent 12-second widescreen camera loop on desktop and mobile. **Watch film** opens a separate 1080p H.264 edit with ten shots at 24 fps and optional synthesised engine audio. The Porsche, Golf and Defender retain their 28-second silent orbits at 30 fps, with separate landscape and portrait versions. Posters support reduced motion and autoplay restrictions. The browser plays video without loading 3D models. The standalone HTML embeds the media and creates local playback URLs on demand.

## Render and export

The editable Peugeot scene and camera preset are in the local `Deliverables/7921047/` folder. Update the silent loop and poster in `public/films/7921047.mp4` and `7921047.webp`, and the full edit in `7921047-ignition.mp4`. The earlier Three.js Peugeot renderer would overwrite the new loop.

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
