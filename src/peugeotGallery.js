// Listing 7921047. Keep the dealer's original photo numbers for the additional views.
const base = './cars/7921047/'
const original = [8, 9, 7, 28, 27, 32, 42, 59]
const groups = [
  ['Exterior', [8, 7, 4, 17, 9, 28, 11, 27, 16, 3, 12, 10]],
  ['Interior', [59, 31, 32, 33, 36, 64, 60, 38, 39, 61, 62, 47, 41, 42, 43, 44, 58]],
  ['Details', [18, 21, 55, 56, 19, 22, 23, 24, 30, 65, 25, 37, 54, 20, 46, 51, 53, 52, 34]],
]
const numbers = groups.flatMap(([, photos]) => photos)
export const peugeotGroups = groups.map(([label, photos]) => ({
  label, start: numbers.indexOf(photos[0]), count: photos.length,
}))
export const peugeotGallery = numbers.map(number => {
  const index = original.indexOf(number)
  return base + (index >= 0 ? index + 1 : 'inspection/' + String(number).padStart(2, '0')) + '.webp'
})
