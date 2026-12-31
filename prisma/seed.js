const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Original PlayNest preview catalog (12 products).
const products = [
  {
    "name": "Rainbow Wooden Building Blocks — 50 Pieces",
    "price": 899,
    "mrp": 1299,
    "category": "Building",
    "ageBand": "3-5",
    "ageLabel": "Ages 3+",
    "badge": "Bestseller",
    "tagline": "Stack castles, towers and whole tiny towns",
    "stock": 24,
    "description": "Fifty solid wooden blocks in every rainbow colour, sized for small hands and big ideas. Build castles, bridges and whole tiny towns, then knock them down and start again — open-ended play that grows with your child.",
    "highlights": [
      "50 solid beechwood pieces in 8 shapes",
      "Non-toxic, water-based rainbow paints",
      "Smooth rounded edges, splinter-free",
      "Builds motor skills and early maths"
    ],
    "imageUrl": "/products/wooden-blocks.jpg",
    "hidden": false
  },
  {
    "name": "MagnaBuild Magnetic Tiles — 64 Pieces",
    "price": 1499,
    "mrp": 2199,
    "category": "Building",
    "ageBand": "3-5",
    "ageLabel": "Ages 3+",
    "badge": "Bestseller",
    "tagline": "Click-together castles that light up in the sun",
    "stock": 18,
    "description": "Sixty-four translucent magnetic tiles that click together into castles, rockets and marble runs. Hold them up to the light and watch the colours glow — geometry has never looked this magical.",
    "highlights": [
      "64 tiles: squares, triangles and windows",
      "Strong magnets, riveted for safety",
      "Food-grade ABS, BPA-free",
      "Teaches shapes, symmetry and STEM basics"
    ],
    "imageUrl": "/products/magnetic-tiles.jpg",
    "hidden": false
  },
  {
    "name": "Cuddles the Teddy Bear — 40 cm",
    "price": 649,
    "mrp": 999,
    "category": "Plush & Soft",
    "ageBand": "1-3",
    "ageLabel": "Ages 1+",
    "badge": "",
    "tagline": "The huggable friend every bedtime needs",
    "stock": 31,
    "description": "Cuddles is 40 cm of cloud-soft plush with embroidered eyes and a squishy belly made for hugging. The bedtime friend your little one will carry everywhere.",
    "highlights": [
      "40 cm, perfectly huggable size",
      "Embroidered eyes — no small parts",
      "Hypoallergenic plush and filling",
      "Machine washable, stays fluffy"
    ],
    "imageUrl": "/products/teddy-bear.jpg",
    "hidden": false
  },
  {
    "name": "Dino Plush Buddy — Green",
    "price": 549,
    "mrp": 799,
    "category": "Plush & Soft",
    "ageBand": "1-3",
    "ageLabel": "Ages 1+",
    "badge": "Almost gone",
    "tagline": "A gentle giant for dino-obsessed kids",
    "stock": 4,
    "description": "A gentle green giant with a soft spiky back and the friendliest roar in the toy box. Dino Plush Buddy is made for cuddles, naps and Jurassic adventures alike.",
    "highlights": [
      "Ultra-soft plush with embroidered details",
      "Safe for toddlers, no detachable parts",
      "Lightweight — easy for small arms",
      "Machine washable"
    ],
    "imageUrl": "/products/plush-dino.jpg",
    "hidden": false
  },
  {
    "name": "Junior Astronomer Telescope Kit",
    "price": 1999,
    "mrp": 2999,
    "category": "STEM",
    "ageBand": "9+",
    "ageLabel": "Ages 8+",
    "badge": "New",
    "tagline": "First moons, craters and constellations",
    "stock": 12,
    "description": "A real beginner telescope with two eyepieces, a sturdy tripod and a star map to guide the first night-sky adventures. See the Moon's craters up close and find constellations together.",
    "highlights": [
      "50mm refractor, 18x–90x magnification",
      "Two eyepieces plus finder scope",
      "Adjustable aluminium tripod",
      "Includes star map and activity guide"
    ],
    "imageUrl": "/products/telescope.jpg",
    "hidden": false
  },
  {
    "name": "Wooden Railway Figure-8 Train Set",
    "price": 1299,
    "mrp": 1799,
    "category": "Vehicles & Outdoor",
    "ageBand": "3-5",
    "ageLabel": "Ages 3+",
    "badge": "",
    "tagline": "Choo-choo through bridges, trees and tiny towns",
    "stock": 15,
    "description": "A complete figure-8 wooden railway with a bridge, trees, houses and a magnetic train that really rolls. Compatible with most major wooden track brands, so the town can keep growing.",
    "highlights": [
      "35 pieces: track, bridge, train and scenery",
      "Magnetic couplings, easy to connect",
      "Compatible with major wooden railways",
      "Solid wood, child-safe paints"
    ],
    "imageUrl": "/products/wooden-train.jpg",
    "hidden": false
  },
  {
    "name": "World Animals Jigsaw Puzzle — 100 Pieces",
    "price": 449,
    "mrp": 649,
    "category": "Puzzles & Games",
    "ageBand": "6-8",
    "ageLabel": "Ages 5+",
    "badge": "",
    "tagline": "Piece together a planet full of animals",
    "stock": 40,
    "description": "One hundred chunky pieces come together into a colourful world map full of animals — lions in Africa, penguins at the pole, kangaroos down under. Geography, the fun way.",
    "highlights": [
      "100 thick, easy-grip pieces",
      "Finished size 60 × 40 cm",
      "Includes animal fact poster",
      "Builds focus and world knowledge"
    ],
    "imageUrl": "/products/jigsaw-puzzle.jpg",
    "hidden": false
  },
  {
    "name": "Jungle Adventure Family Board Game",
    "price": 799,
    "mrp": 1099,
    "category": "Puzzles & Games",
    "ageBand": "6-8",
    "ageLabel": "Ages 6+",
    "badge": "Family pick",
    "tagline": "Race through the jungle — watch out for the river!",
    "stock": 20,
    "description": "Race your explorer through the jungle, dodge the river rapids and be first to the golden temple. A 20-minute family game with simple rules and lots of giggles.",
    "highlights": [
      "2–4 players, 20-minute games",
      "Simple rules kids learn in minutes",
      "Chunky pawns and big dice",
      "Great for family game night"
    ],
    "imageUrl": "/products/board-game.jpg",
    "hidden": false
  },
  {
    "name": "Turbo Stunt Remote-Control Car",
    "price": 1199,
    "mrp": 1699,
    "category": "Vehicles & Outdoor",
    "ageBand": "6-8",
    "ageLabel": "Ages 6+",
    "badge": "",
    "tagline": "360° flips, spins and two-wheel tricks",
    "stock": 9,
    "description": "This double-sided stunt car flips, spins 360° and drives on two wheels — and keeps going when it lands upside down. Rechargeable battery, 2.4GHz remote, endless tricks.",
    "highlights": [
      "360° flips and two-wheel stunts",
      "Double-sided — never gets stuck",
      "Rechargeable battery, USB charging",
      "2.4GHz remote, 40 m range"
    ],
    "imageUrl": "/products/rc-car.jpg",
    "hidden": false
  },
  {
    "name": "FirstRide Balance Bike — Matte Black",
    "price": 2499,
    "mrp": 3499,
    "category": "Vehicles & Outdoor",
    "ageBand": "3-5",
    "ageLabel": "Ages 2–5",
    "badge": "",
    "tagline": "The wobble-free way to learn to ride",
    "stock": 7,
    "description": "No pedals, no training wheels — just balance. The lightweight FirstRide teaches steering and balance first, so switching to a pedal bike later takes minutes, not weeks.",
    "highlights": [
      "Lightweight steel frame, 3.2 kg",
      "Adjustable seat and handlebar",
      "Puncture-proof foam tyres",
      "For ages 2–5, up to 30 kg"
    ],
    "imageUrl": "/products/balance-bike.jpg",
    "hidden": false
  },
  {
    "name": "Pastel Wooden Stacking Rings",
    "price": 399,
    "mrp": 599,
    "category": "Baby & Toddler",
    "ageBand": "1-3",
    "ageLabel": "Ages 1+",
    "badge": "",
    "tagline": "First stacking, sorting and colour play",
    "stock": 36,
    "description": "Six pastel wooden rings and a wobbly base for first stacking, sorting and colour learning. Sized for tiny hands, finished with baby-safe paints.",
    "highlights": [
      "6 pastel rings plus rocking base",
      "Solid wood, water-based paints",
      "Builds hand-eye coordination",
      "Teaches size order and colours"
    ],
    "imageUrl": "/products/stacking-rings.jpg",
    "hidden": false
  },
  {
    "name": "Mega Art Case — 145 Pieces",
    "price": 999,
    "mrp": 1499,
    "category": "Art & Craft",
    "ageBand": "6-8",
    "ageLabel": "Ages 5+",
    "badge": "Gift ready",
    "tagline": "Every colour a young artist could ask for",
    "stock": 22,
    "description": "Crayons, markers, watercolours, oil pastels and more — 145 pieces in one carry-anywhere case. Everything a young artist needs, neatly in its place.",
    "highlights": [
      "145 pieces: crayons, markers, paints",
      "Sturdy carry case with handle",
      "Non-toxic, washable colours",
      "Perfect gift for creative kids"
    ],
    "imageUrl": "/products/art-kit.jpg",
    "hidden": false
  }
];

async function main() {
  for (const p of products) {
    const data = { ...p, highlights: JSON.stringify(p.highlights) };
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (existing) await prisma.product.update({ where: { id: existing.id }, data });
    else await prisma.product.create({ data });
  }
  console.log(`Seeded ${products.length} products`);
}

main().finally(() => prisma.$disconnect());
