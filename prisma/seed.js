const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Multiple verified working Unsplash photos per stadium
const photoSets = [
  [
    "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80",
    "https://images.unsplash.com/photo-1518091043644-c1d445eb951c?w=800&q=80",
    "https://images.unsplash.com/photo-1522778119026-d1530742d059?w=800&q=80",
    "https://images.unsplash.com/photo-1431324155629-1a5d3245f239?w=800&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1551958219-acbc608c6377?w=800&q=80",
    "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80",
    "https://images.unsplash.com/photo-1553778263-73a83bab9b0c?w=800&q=80",
    "https://images.unsplash.com/photo-1518091043644-c1d445eb951c?w=800&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1522778119026-d1530742d059?w=800&q=80",
    "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80",
    "https://images.unsplash.com/photo-1431324155629-1a5d3245f239?w=800&q=80",
    "https://images.unsplash.com/photo-1551958219-acbc608c6377?w=800&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1431324155629-1a5d3245f239?w=800&q=80",
    "https://images.unsplash.com/photo-1553778263-73a83bab9b0c?w=800&q=80",
    "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80",
    "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1553778263-73a83bab9b0c?w=800&q=80",
    "https://images.unsplash.com/photo-1522778119026-d1530742d059?w=800&q=80",
    "https://images.unsplash.com/photo-1551958219-acbc608c6377?w=800&q=80",
    "https://images.unsplash.com/photo-1518091043644-c1d445eb951c?w=800&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80",
    "https://images.unsplash.com/photo-1431324155629-1a5d3245f239?w=800&q=80",
    "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80",
    "https://images.unsplash.com/photo-1553778263-73a83bab9b0c?w=800&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1518091043644-c1d445eb951c?w=800&q=80",
    "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80",
    "https://images.unsplash.com/photo-1522778119026-d1530742d059?w=800&q=80",
    "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80"
  ],
];

const stadiumNames = [
  "Central Arena Dushanbe", "Sino District Pitch", "Rudaki Park Field",
  "Somoni Elite Ground", "Firdavsi Sports Complex", "Istiqlol Training Center",
  "Pamir Stadium", "Vahdat Indoor Arena", "Hisor Pro Pitch",
  "Shohmansur Football Club", "Zarafshon Mini Pitch", "82nd Microdistrict Field",
  "Profsoyuz Stadium", "Ayni Park Pitch", "Bagh-e-Iram Field"
];

const addresses = [
  "Somoni Ave 14", "Sino St 8", "Rudaki Ave 102",
  "Karamov St 4", "Firdavsi St 99", "Nusratullo Makhsum 12",
  "Sportivnaya 1", "Ayni St 55", "Bofanda St 2",
  "Lohuti St 41", "Zarafshon 2nd pass", "82nd Dist, Block 4",
  "Profsoyuz St 88", "Ayni Park Zone", "Botanical Garden Area"
];

async function main() {
  console.log('Seeding database...');

  await prisma.booking.deleteMany();
  await prisma.review.deleteMany();
  await prisma.stadium.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('superadmin', 10);

  const owner = await prisma.user.create({
    data: { username: 'admin', password: hashedPassword, role: 'OWNER' },
  });
  console.log(`Created OWNER: admin / superadmin`);

  const normalUser = await prisma.user.create({
    data: { username: 'user1', password: hashedPassword, role: 'USER' },
  });
  console.log(`Created USER: user1 / superadmin`);

  for (let i = 0; i < 15; i++) {
    const is_indoor = Math.random() > 0.6;
    const price = 150 + Math.floor(Math.random() * 200);
    const rating = 3.5 + Math.random() * 1.5;

    const s = await prisma.stadium.create({
      data: {
        name: stadiumNames[i],
        length: 90 + Math.floor(Math.random() * 20),
        width: 45 + Math.floor(Math.random() * 25),
        price,
        is_indoor,
        phone: '+992 90 000 00' + (10 + i),
        whatsapp: '+992 90 000 00' + (10 + i),
        address: addresses[i],
        landmark: 'Near the main road',
        photos: photoSets[i % photoSets.length],
        ownerId: owner.id,
        rating,
        reviewCount: 1,
        booked_hours: Math.random() > 0.5 ? ["18:00 - 19:00", "20:00 - 21:00"] : []
      }
    });

    await prisma.review.create({
      data: {
        text: "Great field, amazing quality! Highly recommend.",
        rating: Math.round(rating),
        stadiumId: s.id,
        authorId: normalUser.id
      }
    });
  }

  console.log('Seeded 15 stadiums with 4 photos each!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
