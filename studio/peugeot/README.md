# WCM Peugeot 206 GTi 180 WRC replica

Stock [7921047](https://www.wcmotors.co.uk/used-peugeot-206-west-kilbride-ayrshire-7921047), registration X400 WRC. This is an original sectional reconstruction based on the dealer's photographs. It uses no downloaded vehicle mesh. The dimensions are estimates for visualisation. This is neither a measured scan nor a technical drawing.

## Model

The asynchronous `loadCar()` in `car.js` creates one fixed, self-contained Three.js group. The nose points towards positive Z, Y is vertical and dimensions are in metres. Use the project’s studio renderer for the film and GLB export. The body, plate, glazing, wheels, competition cabin, twin rear wing and lettering stay in place throughout a full camera orbit.

The axle positions, wall thicknesses, body contours and wheel openings use profiles drawn against dealer views 07 and 28. Views 08, 09, 17 and 27 establish the nose, tail and bumper wrap. The roof, side glass and wing use their own cross sections. The glass receives scene reflections. No outdoor view is mapped to the windows. The side artwork on the two flanks differs on purpose. See views 23–26, 28, 30, 37 and 65. The positions of the white cage tubes and competition seats use views 32, 33, 42, 49 and 58.

`graphics.js` draws the livery, wheels' neighbouring sponsor marks, event numbers, driver names and plates on UV maps. Most lettering and small sponsor marks are approximate. Body proportions and surfaces hidden by other parts are inferred. The closed exterior is the intended view. Doors and suspension do not articulate. The simplified cabin is designed to be seen through the glass.

## Photographic textures

Two WCM photographs are included without alteration to provide coordinates for the reflector details. Only local optical details from each photograph are sampled on the curved lamp surfaces and the nose badge.

- [Image 56, front headlamp](https://images.clickdealer.co.uk/vehicles/7921/7921047/1280x960/192937574.jpg) is stored as `front-optics.jpg`.
- [Image 54, rear lamp](https://images.clickdealer.co.uk/vehicles/7921/7921047/1280x960/192937569.jpg) is stored as `rear-optics.jpg`.

Dealer photography and third-party marks remain with their respective rights holders. Use for private review. Confirm permission before distributing assets or using them in a public campaign.
