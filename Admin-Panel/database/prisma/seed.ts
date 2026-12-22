import { PrismaClient, UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Kokan Job Connect database...');

  // 1. Seed Super Admin (credentials must come from environment variables)
  const adminPhone = process.env.SUPER_ADMIN_PHONE || '+919999999999';
  const adminEmail = process.env.SUPER_ADMIN_EMAIL || 'admin@kokanjobconnect.in';
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD;

  if (!adminPassword) {
    throw new Error(
      'SUPER_ADMIN_PASSWORD environment variable is required to seed the Super Admin account.',
    );
  }

  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { phone: adminPhone },
    update: {},
    create: {
      phone: adminPhone,
      email: adminEmail,
      passwordHash: adminPasswordHash,
      fullName: 'Kokan Connect Super Admin',
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      language: 'en',
    },
  });

  // 2. Seed Raigad District Talukas
  const raigadTalukas = [
    'Alibag',
    'Panvel',
    'Pen',
    'Karjat',
    'Khalapur',
    'Roha',
    'Mahad',
    'Mangaon',
    'Murud',
    'Poladpur',
    'Shrivardhan',
    'Sudhagad',
    'Tala',
    'Uran',
    'Mhasla',
  ];

  for (const taluka of raigadTalukas) {
    const existing = await prisma.location.findFirst({
      where: { district: 'Raigad', taluka, village: null, pincode: null },
    });
    if (!existing) {
      await prisma.location.create({
        data: {
          state: 'Maharashtra',
          district: 'Raigad',
          taluka,
          isActive: true,
        },
      });
    }
  }

  // 3. Seed Job Categories (EN, MR, HI)
  const categories = [
    { slug: 'manufacturing-midc', nameEn: 'Manufacturing & MIDC', nameMr: 'उत्पादन आणि एमआयडीसी', nameHi: 'विनिर्माण और एमआईडीसी', isService: false },
    { slug: 'hospitality-tourism', nameEn: 'Hospitality & Tourism', nameMr: 'हॉस्पिटॅलिटी आणि पर्यटन', nameHi: 'आतिथ्य और पर्यटन', isService: false },
    { slug: 'retail-sales', nameEn: 'Retail & Sales', nameMr: 'किरकोळ विक्री', nameHi: 'खुदरा और बिक्री', isService: false },
    { slug: 'driving-logistics', nameEn: 'Driving & Logistics', nameMr: 'ड्रायव्हिंग आणि लॉजिस्टिक्स', nameHi: 'ड्राइविंग और लॉजिस्टिक्स', isService: false },
    { slug: 'office-admin', nameEn: 'Office & Administration', nameMr: 'कार्यालयीन कामकाज', nameHi: 'कार्यालय और प्रशासन', isService: false },
    { slug: 'healthcare-pharma', nameEn: 'Healthcare & Pharma', nameMr: 'आरोग्य आणि फार्मा', nameHi: 'स्वास्थ्य और फार्मा', isService: false },
    { slug: 'construction-skilled', nameEn: 'Construction & Skilled Trades', nameMr: 'बांधकाम आणि कुशल कामगार', nameHi: 'निर्माण और कुशल कारीगर', isService: false },
    { slug: 'agriculture-fisheries', nameEn: 'Agriculture & Fisheries', nameMr: 'शेती आणि मत्स्यव्यवसाय', nameHi: 'कृषि और मत्स्य पालन', isService: false },
    { slug: 'education-training', nameEn: 'Education & Training', nameMr: 'शिक्षण आणि प्रशिक्षण', nameHi: 'शिक्षा और प्रशिक्षण', isService: false },
    { slug: 'it-digital', nameEn: 'IT & Digital Services', nameMr: 'आयटी आणि डिजिटल सेवा', nameHi: 'आईटी और डिजिटल सेवाएं', isService: false },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  // 4. Seed Platform Settings
  const settings = [
    { key: 'require_job_moderation', value: 'true' },
    { key: 'default_district', value: 'Raigad' },
    { key: 'supported_languages', value: 'en,mr,hi' },
  ];

  for (const s of settings) {
    await prisma.platformSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  console.log('Database seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
