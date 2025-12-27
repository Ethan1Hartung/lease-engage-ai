import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ============================================================================
  // 1. PROPERTIES
  // ============================================================================
  console.log('📦 Creating properties...');

  const property1 = await prisma.property.upsert({
    where: { slug: 'sunset-apartments' },
    update: {},
    create: {
      name: 'Sunset Apartments',
      slug: 'sunset-apartments',
      addressLine1: '123 Sunset Boulevard',
      city: 'Los Angeles',
      state: 'CA',
      zip: '90028',
      phone: '(555) 123-4567',
      email: 'leasing@sunsetapartments.com',
      timezone: 'America/Los_Angeles',
    },
  });

  const property2 = await prisma.property.upsert({
    where: { slug: 'riverside-commons' },
    update: {},
    create: {
      name: 'Riverside Commons',
      slug: 'riverside-commons',
      addressLine1: '456 Riverside Drive',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      phone: '(512) 555-7890',
      email: 'info@riversidecommons.com',
      timezone: 'America/Chicago',
    },
  });

  console.log(`✅ Created properties: ${property1.name}, ${property2.name}`);

  // ============================================================================
  // 2. FLOOR PLANS
  // ============================================================================
  console.log('🏠 Creating floor plans...');

  const floorPlans = [
    {
      propertyId: property1.id,
      name: 'Studio',
      bedrooms: 0,
      bathrooms: 1.0,
      sqftMin: 450,
      sqftMax: 550,
      rentMin: 1200.00,
      rentMax: 1400.00,
      description: 'Cozy studio with modern finishes',
      isActive: true,
    },
    {
      propertyId: property1.id,
      name: '1 Bedroom',
      bedrooms: 1,
      bathrooms: 1.0,
      sqftMin: 650,
      sqftMax: 750,
      rentMin: 1800.00,
      rentMax: 2100.00,
      description: 'Spacious 1BR with walk-in closet',
      isActive: true,
    },
    {
      propertyId: property1.id,
      name: '2 Bedroom',
      bedrooms: 2,
      bathrooms: 2.0,
      sqftMin: 950,
      sqftMax: 1100,
      rentMin: 2800.00,
      rentMax: 3200.00,
      description: 'Perfect for roommates or small families',
      isActive: true,
    },
    {
      propertyId: property2.id,
      name: '1 Bedroom Deluxe',
      bedrooms: 1,
      bathrooms: 1.5,
      sqftMin: 750,
      sqftMax: 850,
      rentMin: 1600.00,
      rentMax: 1900.00,
      description: 'Upgraded 1BR with balcony',
      isActive: true,
    },
  ];

  for (const plan of floorPlans) {
    await prisma.floorPlan.upsert({
      where: {
        id: `${plan.propertyId}-${plan.name}`.replace(/\s+/g, '-').toLowerCase(),
      },
      update: plan,
      create: plan,
    });
  }

  console.log(`✅ Created ${floorPlans.length} floor plans`);

  // ============================================================================
  // 3. OBJECTION TYPES
  // ============================================================================
  console.log('🚫 Creating objection types...');

  const objectionTypes = [
    {
      code: 'rent_too_high',
      name: 'Rent Too High',
      description: 'Prospect expresses concern about rental price',
      defaultPriority: 10,
    },
    {
      code: 'location',
      name: 'Location Concerns',
      description: 'Questions or concerns about neighborhood/location',
      defaultPriority: 8,
    },
    {
      code: 'timing',
      name: 'Move-in Timing',
      description: 'Issues with move-in date or availability',
      defaultPriority: 7,
    },
    {
      code: 'space_size',
      name: 'Space/Size',
      description: 'Concerns about unit size or layout',
      defaultPriority: 6,
    },
    {
      code: 'pets',
      name: 'Pet Policy',
      description: 'Questions about pet restrictions or fees',
      defaultPriority: 9,
    },
    {
      code: 'amenities',
      name: 'Amenities',
      description: 'Questions about building amenities or features',
      defaultPriority: 5,
    },
    {
      code: 'lease_terms',
      name: 'Lease Terms',
      description: 'Concerns about lease length or terms',
      defaultPriority: 7,
    },
    {
      code: 'competition',
      name: 'Comparing to Competitors',
      description: 'Mentioning other properties or options',
      defaultPriority: 8,
    },
  ];

  const createdObjections = [];
  for (const obj of objectionTypes) {
    const created = await prisma.objectionType.upsert({
      where: { code: obj.code },
      update: obj,
      create: obj,
    });
    createdObjections.push(created);
  }

  console.log(`✅ Created ${createdObjections.length} objection types`);

  // ============================================================================
  // 4. KNOWLEDGE ITEMS
  // ============================================================================
  console.log('📚 Creating knowledge items...');

  const knowledgeItems = [
    // Property-specific knowledge
    {
      propertyId: property1.id,
      type: 'amenity',
      category: 'Building Features',
      title: 'Rooftop Pool & Lounge',
      shortBullet: 'Exclusive rooftop pool with city views and lounge area',
      longPlaybook: 'Our rooftop pool and lounge area offers stunning city views and is perfect for relaxing or entertaining. It\'s available to all residents and includes grilling stations, cabanas, and a bar area. This is one of our most popular amenities and sets us apart from other properties in the area.',
      priority: 10,
      tags: ['amenity', 'pool', 'rooftop', 'entertainment'],
      isActive: true,
    },
    {
      propertyId: property1.id,
      type: 'promo',
      category: 'Special Offers',
      title: 'Move-in Special: $1,500 Off',
      shortBullet: 'Limited time: $1,500 off first month\'s rent for new leases',
      longPlaybook: 'We\'re currently offering a special move-in promotion: $1,500 off your first month\'s rent for any new lease signed this month. This is a limited-time offer and applies to all floor plans. Combined with our competitive base rent, this makes our property an exceptional value.',
      priority: 10,
      tags: ['promotion', 'discount', 'move-in', 'limited-time'],
      isActive: true,
    },
    {
      propertyId: property1.id,
      type: 'policy',
      category: 'Pet Policy',
      title: 'Pet-Friendly Community',
      shortBullet: 'Dogs and cats welcome with pet deposit',
      longPlaybook: 'We\'re a pet-friendly community! We welcome dogs and cats (up to 2 pets per unit, max 75 lbs each). There\'s a one-time pet deposit of $300 per pet and a monthly pet rent of $25 per pet. We have a dog park on-site and walking trails nearby.',
      priority: 8,
      tags: ['pets', 'policy', 'dogs', 'cats'],
      isActive: true,
    },
    // General objection tips
    {
      propertyId: null, // Global knowledge item
      type: 'objection_tip',
      category: 'Rent Objections',
      title: 'Addressing "Rent Too High" Objections',
      shortBullet: 'Emphasize value, amenities, location, and flexible terms',
      longPlaybook: 'When a prospect says the rent is too high:\n1. Acknowledge their concern\n2. Highlight the value proposition (amenities, location, quality)\n3. Compare to market rates in the area\n4. Mention any current promotions or move-in specials\n5. Discuss flexible lease terms or payment options\n6. Offer to show comparable units or discuss budget-friendly alternatives',
      priority: 10,
      tags: ['objection', 'rent', 'pricing', 'value'],
      isActive: true,
    },
    {
      propertyId: null,
      type: 'objection_tip',
      category: 'Timing Objections',
      title: 'Handling Move-in Date Concerns',
      shortBullet: 'Discuss flexibility, waitlist options, and early move-in incentives',
      longPlaybook: 'If the move-in date doesn\'t align:\n1. Check availability for alternative dates\n2. Discuss waitlist options if preferred unit isn\'t available\n3. Offer early move-in if unit is ready\n4. Explain our flexible lease start dates\n5. Consider prorated rent for mid-month moves',
      priority: 8,
      tags: ['objection', 'timing', 'move-in', 'availability'],
      isActive: true,
    },
    {
      propertyId: null,
      type: 'sop',
      category: 'Leasing Process',
      title: 'Standard Application Process',
      shortBullet: 'Application fee $50, credit check, income verification, 24-48hr approval',
      longPlaybook: 'Our application process is straightforward:\n1. Submit application with $50 non-refundable fee\n2. Credit check (minimum 600 score preferred)\n3. Income verification (3x monthly rent required)\n4. Background check\n5. Approval typically within 24-48 hours\n6. Security deposit due upon approval (equal to one month\'s rent)',
      priority: 5,
      tags: ['process', 'application', 'screening'],
      isActive: true,
    },
  ];

  const createdKnowledge = [];
  for (const item of knowledgeItems) {
    const created = await prisma.knowledgeItem.create({
      data: item,
    });
    createdKnowledge.push(created);
  }

  console.log(`✅ Created ${createdKnowledge.length} knowledge items`);

  // ============================================================================
  // 5. OBJECTION KNOWLEDGE MAPPINGS
  // ============================================================================
  console.log('🔗 Linking objections to knowledge items...');

  const rentObjection = createdObjections.find((o) => o.code === 'rent_too_high');
  const timingObjection = createdObjections.find((o) => o.code === 'timing');
  const petsObjection = createdObjections.find((o) => o.code === 'pets');

  const rentTip = createdKnowledge.find((k) => k.title.includes('Rent Too High'));
  const timingTip = createdKnowledge.find((k) => k.title.includes('Move-in Date'));
  const petPolicy = createdKnowledge.find((k) => k.title.includes('Pet-Friendly'));

  const mappings = [];
  if (rentObjection && rentTip) {
    mappings.push({
      objectionTypeId: rentObjection.id,
      knowledgeItemId: rentTip.id,
      propertyId: null, // Global mapping
      priorityOverride: 10,
    });
  }

  if (timingObjection && timingTip) {
    mappings.push({
      objectionTypeId: timingObjection.id,
      knowledgeItemId: timingTip.id,
      propertyId: null,
      priorityOverride: 8,
    });
  }

  if (petsObjection && petPolicy) {
    mappings.push({
      objectionTypeId: petsObjection.id,
      knowledgeItemId: petPolicy.id,
      propertyId: property1.id, // Property-specific
      priorityOverride: 9,
    });
  }

  for (const mapping of mappings) {
    await prisma.objectionKnowledge.create({
      data: mapping,
    });
  }

  console.log(`✅ Created ${mappings.length} objection-knowledge mappings`);

  console.log('✨ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

