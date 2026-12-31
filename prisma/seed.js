const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const products = [
  ['Rainbow Stacker', 'Colourful stacking rings that build motor skills.', 499, 799, 'Educational', '0-2 years', 24, 'rainbow-stacker'],
  ['Plush Elephant', 'Soft cuddly elephant with embroidered eyes.', 699, 999, 'Soft Toys', '0-2 years', 18, 'plush-elephant'],
  ['Building Blocks 100pc', '100 interlocking blocks in bright colours.', 899, 1299, 'Building', '3-5 years', 15, 'building-blocks'],
  ['Remote Control Car', 'Rechargeable stunt car with 2.4GHz remote.', 1499, 2199, 'Vehicles', '6-8 years', 10, 'remote-car'],
  ['Dino Figure Set', 'Set of 6 detailed dinosaur figures.', 599, 899, 'Figures', '3-5 years', 4, 'dino-figure'],
  ['Art & Colour Kit', 'Crayons, watercolours, brushes and paper in a carry case.', 549, 849, 'Art', '6-8 years', 20, 'art-kit'],
  ['India Map Puzzle', 'Wooden state-wise map puzzle of India.', 449, 699, 'Educational', '6-8 years', 16, 'puzzle-map'],
  ['Soft Play Ball', 'Lightweight foam ball, safe for indoor play.', 299, 449, 'Outdoor', '0-2 years', 30, 'soft-ball'],
  ['Mini Toy Kitchen', 'Play kitchen set with pots, pans and utensils.', 1799, 2599, 'Pretend Play', '3-5 years', 8, 'toy-kitchen'],
  ['Magic Sand Set', 'Mouldable kinetic sand with shapes and tray.', 649, 949, 'Art', '3-5 years', 14, 'magic-sand'],
  ['Bedtime Story Book', 'Illustrated collection of 20 bedtime stories.', 399, 599, 'Books', '3-5 years', 25, 'story-book'],
  ['Bubble Wand Duo', 'Two giant bubble wands with refill solution.', 249, 399, 'Outdoor', '3-5 years', 28, 'bubble-wand'],
];

async function main() {
  for (const [name, description, price, mrp, category, ageBand, stock, slug] of products) {
    const existing = await prisma.product.findFirst({ where: { name } });
    const data = { name, description, price, mrp, category, ageBand, stock, imageUrl: `/products/${slug}.svg` };
    if (existing) await prisma.product.update({ where: { id: existing.id }, data });
    else await prisma.product.create({ data });
  }
  console.log(`Seeded ${products.length} products`);
}

main().finally(() => prisma.$disconnect());
