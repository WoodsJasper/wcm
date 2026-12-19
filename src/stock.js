import officialListings from './officialListings.json' with { type: 'json' }
import {gtsImages,gtsGroups} from './gtsGallery.js'
import {peugeotGallery, peugeotGroups} from './peugeotGallery.js'
import {extraCars} from './stockExtra.js'

// Dealer catalogue snapshot. Do not infer commerce links for new cars without checking the advert.
export const stockChecked = '2026-12-19'
export const checkedDate = new Date(stockChecked+'T12:00:00Z').toLocaleDateString('en-GB',{dateStyle:'medium',timeZone:'Europe/London'})
// Both links were checked on the advertised cars. POA cars only offer an enquiry.
const callbackIds = new Set([
  '8071690', '7963569', '8301132', '8439397', '8419272', '8335242', '8361107',
  '8286522', '8218506', '8260989', '8433712', '8111441', '8356891', '8040175',
  '8436204', '8278986', '8430836', '8370360', '7535538', '8378902', '7921047',
  '8455851', '8286646', '8249099', '8436196', '8212788', '8408735', '8335102',
  '8370382', '8077025', '8355190', '8389299', '8272368', '8356902', '7919621',
  '8374688', '8362578', '8286287',
])
const reserveIds = new Set([...callbackIds].filter(id => id !== '8455851'))
export const stock = [
  {
    id: "8439397", make: "Porsche", model: "911 Carrera S", trim: "991 · 3.8 PDK",
    year: 2013, price: 54950, miles: 46500, fuel: "Petrol", gearbox: "Automatic",
    body: "Coupé", colour: "White", engine: "3.8L", power: 395, drive: "Rear-wheel drive",
    doors: 2, seats: 4,
    description: "The 3.8-litre flat-six sits behind the rear wheels, paired with Porsche’s PDK gearbox. This white 991 has black leather sports seats, red brake callipers and the five-spoke Carrera S wheels.",
    features: ["20-inch Carrera S wheels", "Black leather interior", "Porsche Active Suspension Management", "PCM navigation", "Automatic rear spoiler", "Split-folding rear seats"],
  },
  {
    id: "8361107", make: "Land Rover", model: "Defender 110", trim: "D300 X-Dynamic HSE",
    year: 2021, price: 41950, miles: 71000, fuel: "Diesel", gearbox: "Automatic",
    body: "SUV", colour: "Brown", engine: "3.0L", power: 296, drive: "Four-wheel drive",
    doors: 5, seats: 5,
    description: "Gondwana Stone paint contrasts with the black exterior trim on this five-seat 110. The sliding panoramic roof opens above a black leather cabin with heated and cooled front seats.",
    features: ["Sliding panoramic roof", "3D surround camera", "Meridian audio", "Adaptive cruise control", "Heated steering wheel", "Matrix LED headlights"],
  },
  {
    id: "8436204", make: "Audi", model: "S3", trim: "Black Edition Sportback · S tronic",
    year: 2018, price: 18950, miles: 64500, fuel: "Petrol", gearbox: "Automatic",
    body: "Hatchback", colour: "Grey", engine: "2.0L", power: 306, drive: "Four-wheel drive",
    doors: 5, seats: 5,
    description: "This Daytona Grey Sportback has the Technology Pack, black leather sports seats and quattro drive. The dealer lists a Stage 1 remap and a resonator delete. The power figure shown is the factory rating.",
    features: ["Technology Pack", "Bang & Olufsen audio", "Heated front seats", "Apple CarPlay", "Parking sensors", "Rear privacy glass"],
  },
  {
    id: "8419272", make: "Porsche", model: "Macan GTS", trim: "2.9 V6 Twin Turbo PDK",
    year: 2022, price: 47950, miles: 46000, fuel: "Petrol", gearbox: "Automatic",
    body: "SUV", colour: "White", engine: "2.9L", power: 434, drive: "Four-wheel drive",
    doors: 5, seats: 5,
    description: "A twin-turbo V6 and seven-speed PDK gearbox power this white Macan GTS. Its black RS Spyder wheels and sports exhaust sit alongside everyday comforts including air suspension and a heated steering wheel.",
    features: ["21-inch RS Spyder wheels", "GTS sports exhaust", "BOSE surround sound", "Adaptive cruise control", "Apple CarPlay", "Heated seats"],
  },
  {
    id: "8430836", make: "Volkswagen", model: "Golf R", trim: "2.0 TSI 4MOTION DSG",
    year: 2019, price: 18650, miles: 66600, fuel: "Petrol", gearbox: "Automatic",
    body: "Hatchback", colour: "White", engine: "2.0L", power: 296, drive: "Four-wheel drive",
    doors: 5, seats: 5,
    description: "This five-door Golf R pairs a 296 bhp turbocharged engine with a DSG gearbox and 4MOTION. The dealer records a February 2026 service that included the gearbox and Haldex system.",
    features: ["Heated front sports seats", "Apple CarPlay", "Reversing camera", "Adaptive headlights", "Adaptive cruise control", "Digital instrument display"],
  },
  {
    id: "8389299", make: "Ford", model: "Fiesta ST-2", trim: "1.5 EcoBoost",
    year: 2019, price: 11250, miles: 54000, fuel: "Petrol", gearbox: "Manual",
    body: "Hatchback", colour: "Blue", engine: "1.5L", power: 197, drive: "Front-wheel drive",
    doors: 5, seats: 5,
    description: "A blue five-door ST-2 with a manual gearbox and 197 bhp. Blue stitching runs from the flat-bottom steering wheel to the gear lever, with Ford SYNC 3 navigation in the centre of the dash.",
    features: ["Quickclear heated windscreen", "Apple CarPlay", "Android Auto", "Keyless start", "Cruise control", "Split-folding rear seats"],
  },
  {
    id: "8408735", make: "Mercedes-Benz", model: "A45 AMG", trim: "2.0 4MATIC DCT",
    year: 2015, price: 14450, miles: 81000, fuel: "Petrol", gearbox: "Automatic",
    body: "Hatchback", colour: "White", engine: "2.0L", power: 355, drive: "Four-wheel drive",
    doors: 5, seats: 5,
    description: "This A45 has the AMG Aerodynamics Package and a panoramic glass roof. The dealer lists a Stage 3 tune, an upgraded Garrett turbo and a replacement downpipe. The power figure shown is the factory rating.",
    features: ["AMG Performance seats", "Panoramic glass roof", "Heated electric front seats", "Paddle shifters", "Black alloy wheels", "Red brake callipers"],
  },
  {
    id: "8436196", make: "Land Rover", model: "Defender 90", trim: "2.5 TD5 Hard Top",
    year: 2005, price: 14950, miles: 95601, fuel: "Diesel", gearbox: "Manual",
    body: "SUV", colour: "Green", engine: "2.5L", power: 120, drive: "Four-wheel drive",
    doors: 3, seats: 2,
    description: "A green short-wheelbase 90 with the TD5 diesel engine and a manual gearbox. The Hard Top layout puts two seats up front and a separate load area behind the bulkhead.",
    features: ["Short wheelbase", "Full-height rear door", "Load anchorage points", "Rear-mounted spare wheel", "Steel wheels", "Cab bulkhead"],
  },
  {
    id: "8374688", make: "Porsche", model: "Boxster S", trim: "986 · 3.2",
    year: 2001, price: 8950, miles: 68000, fuel: "Petrol", gearbox: "Manual",
    body: "Convertible", colour: "Silver", engine: "3.2L", power: 252, drive: "Rear-wheel drive",
    doors: 2, seats: 2,
    description: "A silver 986 Boxster S with a manual gearbox and room for two. Its 3.2-litre flat-six sits just behind the seats, with a folding fabric roof above and luggage space at both ends.",
    features: ["Climate control", "Alloy wheels", "Electric windows", "Front fog lights", "Adjustable steering column", "Height-adjustable seat"],
  },
  {
    id: "8356902", make: "MINI", model: "Cooper S", trim: "Works 210 · 2.0",
    year: 2017, price: 9950, miles: 65000, fuel: "Petrol", gearbox: "Manual",
    body: "Hatchback", colour: "Red", engine: "2.0L", power: 207, drive: "Front-wheel drive",
    doors: 3, seats: 4,
    description: "Finished in Chilli Red, this Works 210 has the six-speed manual gearbox and a switchable JCW Pro exhaust. The black sports seats combine leather and Alcantara.",
    features: ["JCW Pro valved exhaust", "Heated front seats", "JCW Aerodynamics Package", "LED cornering lights", "Cruise control", "Bluetooth audio"],
  },
  {
    id: "8433712", make: "Land Rover", model: "Range Rover", trim: "Vogue SE · 4.4 SDV8",
    year: 2018, price: 25950, miles: 82350, fuel: "Diesel", gearbox: "Automatic",
    body: "SUV", colour: "Grey", engine: "4.4L", power: 334, drive: "Four-wheel drive",
    doors: 5, seats: 5,
    description: "This Vogue SE pairs the 4.4-litre V8 diesel with a light interior and a fixed panoramic roof. Rear passengers have reclining seats with heating and cooling, plus a separate climate zone.",
    features: ["Fixed panoramic roof", "Heated and cooled seats", "Meridian surround sound", "Heated steering wheel", "Touch Pro Duo displays", "360° parking aid"],
  },
  {
    id: "8335102", make: "Jaguar", model: "XKR", trim: "4.2 V8 Supercharged",
    year: 2008, price: 13450, miles: 55000, fuel: "Petrol", gearbox: "Automatic",
    body: "Coupé", colour: "Grey", engine: "4.2L", power: 414, drive: "Rear-wheel drive",
    doors: 2, seats: 4,
    description: "A grey two-door XKR with a light interior and a pair of rear seats. Under the vented bonnet is a supercharged 4.2-litre V8 driving the rear wheels through an automatic gearbox.",
    features: ["Supercharged V8", "Four seats", "Light upholstery", "Alloy wheels", "Vented bonnet", "Quad exhaust outlets"],
  },
  {
    id: "8378902", make: "Land Rover", model: "Range Rover Sport", trim: "Autobiography Dynamic · 3.0 SDV6",
    year: 2016, price: 17750, miles: 80000, fuel: "Diesel", gearbox: "Automatic",
    body: "SUV", colour: "Grey", engine: "3.0L", power: 302, drive: "Four-wheel drive",
    doors: 5, seats: 5,
    description: "This metallic grey Autobiography Dynamic has two-tone leather, black wheels and a panoramic roof. The front seats offer heating and cooling, with heated seats in the second row.",
    features: ["Meridian audio", "Reversing camera", "Panoramic roof", "Powered tailgate", "Heated rear seats", "Chilled storage compartment"],
  },
  {
    id: "8071690",
    registration: 'AF67 ZVL',
    make: "Porsche", model: "911 Carrera 4 GTS", trim: "991 · 3.0 Twin Turbo PDK",
    year: 2017, price: 69950, miles: 39000, fuel: "Petrol", gearbox: "Automatic",
    body: "Coupé", colour: "White", engine: "3.0L", power: 444, drive: "Four-wheel drive",
    doors: 2, seats: 4,
    description: "The Carrera 4 GTS sends power from its twin-turbo flat-six to all four wheels. This white coupé has black wheels, an electric glass sunroof and an Alcantara headlining.",
    features: ["Electric glass sunroof", "Alcantara headlining", "Front and rear parking sensors", "Cruise control", "Heated front seats", "Dual-zone climate control"],
  },
  {
    id: "7921047", make: "Peugeot", model: "206 GTi 180", trim: "2.0 · WRC replica",
    year: 2003, price: 16950, miles: 98000, fuel: "Petrol", gearbox: "Manual",
    body: "Hatchback", colour: "White", engine: "2.0L", power: 180, drive: "Front-wheel drive",
    doors: 3, seats: 2,
    description: "This 206 GTi 180 wears the number 22 Peugeot Sport and Esso rally livery, with Panizzi lettering on the rear side windows. The WRC replica build pairs widened arches, a vented bonnet and a roof scoop with two OMP bucket seats and a roll cage.",
    features: ["Limited-slip differential", "Coilover suspension", "H&R anti-roll bar", "Uprated brakes", "Carbon fibre door panels", "OMP steering wheel"],
  },
  ...extraCars,
].filter(car => car.status!=='sold').map(car => ({
  ...car,
  status: car.status || 'available',
  listing: officialListings[car.id],
  callbackUrl: callbackIds.has(car.id) ? 'https://www.wcmotors.co.uk/email.php?enquiry=' + car.id : undefined,
  reserveUrl: (!car.status || car.status==='available') && reserveIds.has(car.id) && car.price > 0 ? 'https://www.wcmotors.co.uk/engage-deep-link.php?subdomain=west-coast-motors-ltd&vehicle_id=' + car.id : undefined,
  photoGroups: car.id==='8071690' ? gtsGroups : car.id === '7921047' ? peugeotGroups : [],
  images: (car.id==='8071690' ? gtsImages.map(path=>'./'+path) : car.id === '7921047' ? peugeotGallery : Array.from({length: 8}, (_, i) => `./cars/${car.id}/${i + 1}.webp`))
    .map(path => globalThis.__WCM?.[path] || path),
}))
