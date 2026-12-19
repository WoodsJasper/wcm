// WCM listing 8071690, AF67 ZVL. Numbers match the dealer's gallery.
const groups = [
  ['Exterior', [14, 2, 11, 13, 8, 65, 67, 66, 18, 1, 3, 4, 5, 6, 7, 9, 10, 12, 15, 16, 17, 19, 69, 72]],
  ['Interior', [81, 35, 68, 56, 33, 34, 74, 82, 41, 42, 36, 75, 76, 77, 49, 40, 70, 71, 50, 78, 79, 80]],
  ['Details', [27, 32, 57, 60, 46, 48, 47, 39, 43, 44, 45, 38, 61, 73, 52, 51, 53, 54, 55, 64, 62, 59, 58, 37, 31, 30, 29, 63, 28, 26, 20, 21, 22, 23, 83, 24, 25]],
]
const numbers = groups.flatMap(([, photos]) => photos)
export const gtsImages = numbers.map(number => 'cars/gts/' + String(number).padStart(2, '0') + '.webp')
export const gtsGroups = groups.map(([label, photos]) => ({
  label, start: numbers.indexOf(photos[0]), count: photos.length,
}))
