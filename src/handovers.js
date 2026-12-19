// See PHOTOGRAPHY.md for the source of each handover.
const subjects = [
 'silver Mazda roadster with a red bow','black Aston Martin','yellow Ford Focus','blue hatchback','grey Porsche','blue Volkswagen',
 'silver Porsche','black Audi','grey Peugeot','white Audi','red Porsche 911','grey Volvo',
 'black Mazda roadster','red SEAT','black Volkswagen','red Volkswagen','white Audi','blue Ford Focus',
 'white Mercedes-Benz','white Audi TT','grey Range Rover','black hatchback','silver Ford','blue BMW',
 'white Audi','red BMW','blue 4x4','orange sports car','grey Audi','black hatchback',
 'brown Volkswagen','black and white Abarth','black Mercedes-Benz','grey Audi','white Nissan GT-R','grey Volkswagen',
 'white Volkswagen','blue Volkswagen','grey Porsche','black SUV','yellow Nissan GT-R','white Ford Focus',
 'black Nissan GT-R','red Volkswagen','grey Renault','silver Audi','blue Subaru','white Mercedes-Benz',
 'blue SUV','white Aston Martin','white Mazda','black Volkswagen','blue Volkswagen','dark BMW',
 'grey Ford Fiesta','white BMW','white Volkswagen Golf GTI','grey Porsche','grey Land Rover Defender','grey Volkswagen Golf',
 'blue Bentley','silver Volvo','white Audi','black Ford pickup','black Audi TT','grey Audi',
 'black sports car','black MINI','red SEAT','grey Volvo','dark Volkswagen Golf','silver Subaru',
 'white Honda Civic','grey Porsche 911','grey BMW','white Audi R8','BMW and Volkswagen','dark Mercedes-Benz',
 'silver Nissan GT-R','white Mercedes-Benz'
]
const lead=[68,11,70,35,64,59,57,41,1,26,76,17,79,60,39,47,50,62,27,75,18,77,53,67,28,80,14,52,69,6,73,5]
const order=[...lead,...subjects.map((_,i)=>i+1).filter(id=>!lead.includes(id)).sort((a,b)=>(a*137%83)-(b*137%83))]
export const handovers=order.map(id=>({id,src:'./customers/'+id+'.webp',alt:'Customer handover, '+subjects[id-1]}))
