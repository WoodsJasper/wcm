# WCM 8439397 · Porsche 911 Carrera S

The showroom model is an adaptation for [the advertised 2013 car](https://www.wcmotors.co.uk/used-porsche-911-west-kilbride-ayrshire-8439397). The [dealer's close-up of the script](https://images.clickdealer.co.uk/vehicles/8439/8439397/1280x960/208371806.jpg) is retained as `door-reference.jpg`. The material samples just the lettering and conforms it to the two door skins. WCM and its photography providers retain their rights to this photograph.

## Source and credit

The base is [(FREE) Porsche 911 Carrera 4S](https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf) by Lionsharp Studios. The [PlayCanvas source](https://github.com/playcanvas/web-components/blob/main/examples/assets/models/porsche-911-carrera-4s.glb) also credits [Karol Miklas](https://sketchfab.com/karolmiklas). The original and adapted 3D model are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Retain this attribution, the link and the changes below with the model.

## Changes for the film

The source GLB was decoded, stripped of a flat shadow plane and quantised. The exported car has white clearcoat, a replacement set of five-spoke wheels with turned rims, black caps, five bolts and red callipers, adjusted steering and front brake alignment, black intake vanes with diamond mesh, dark exhaust outlets, an updated rear light treatment, new Porsche deck lettering and RF13 DZO plates. The glass reflects the rendered garage. A simplified black interior includes the right-hand steering position.

The 4S is a starting shape. Its proportions and trim, including the rear arches and front intakes, remain approximate. Use the listing images for inspection. The film model is intended for exterior camera moves. Neither the artists nor the manufacturer endorse the demonstration.

## Editing

`car.js` exports `loadCar()`. Run from the studio capture tool at the repository root. The car faces positive Z and uses metres and Y up. `details.js` also supplies the Defender with common loading, geometry, materials and UK registration plate functions.
