export const propertyConfig = {
  property: {
    name: "Sunset Ridge Apartments",
    address: "123 Main Street, Austin, TX 78701",
    phone: "(512) 555-0100",
    email: "leasing@sunsetridge.com",
    officeHours: "Monday-Friday 9am-6pm, Saturday 10am-5pm, Sunday 12pm-4pm"
  },

  floorPlans: [
    {
      id: "studio-a",
      name: "Studio A",
      bedrooms: 0,
      bathrooms: 1,
      sqft: { min: 450, max: 550 },
      priceRange: { min: 1200, max: 1450 }
    },
    {
      id: "one-bed-deluxe",
      name: "One Bedroom Deluxe",
      bedrooms: 1,
      bathrooms: 1,
      sqft: { min: 650, max: 750 },
      priceRange: { min: 1500, max: 1800 }
    },
    {
      id: "two-bed-garden",
      name: "Two Bedroom Garden",
      bedrooms: 2,
      bathrooms: 2,
      sqft: { min: 900, max: 1100 },
      priceRange: { min: 1900, max: 2300 }
    },
    {
      id: "two-bed-penthouse",
      name: "Two Bedroom Penthouse",
      bedrooms: 2,
      bathrooms: 2,
      sqft: { min: 1100, max: 1300 },
      priceRange: { min: 2400, max: 2800 }
    },
    {
      id: "three-bed-family",
      name: "Three Bedroom Family",
      bedrooms: 3,
      bathrooms: 2,
      sqft: { min: 1200, max: 1500 },
      priceRange: { min: 2600, max: 3200 }
    }
  ],

  amenities: {
    fitness: ["24-hour gym", "Yoga studio", "Outdoor fitness stations"],
    recreation: ["Resort-style pool", "Hot tub", "Outdoor grilling areas", "Dog park", "Clubhouse with game room"],
    workspace: ["Co-working lounge", "Conference room", "High-speed WiFi throughout"],
    parking: ["Covered parking available", "Garage parking (limited)", "Electric vehicle charging stations"],
    convenience: ["Package lockers with 24/7 access", "Bike storage", "On-site maintenance", "Controlled access entry"]
  },

  petPolicy: {
    allowed: true,
    maxPets: 2,
    weightLimit: "75 lbs per pet",
    breedRestrictions: ["Pit Bulls", "Rottweilers", "Dobermans", "Aggressive breeds per insurance policy"],
    petDeposit: 300,
    petRent: 25,
    petRentUnit: "per pet per month"
  },

  neighborhood: {
    highlights: [
      "5 minutes to downtown Austin",
      "Walking distance to Whole Foods and Trader Joe's",
      "Near major tech employers (Apple, Tesla, Oracle)",
      "Close to UT Austin campus",
      "Direct access to MetroRail",
      "Top-rated school district"
    ]
  },

  fees: {
    application: 50,
    admin: 150,
    moveIn: {
      description: "First month's rent plus security deposit",
      depositAmount: "Equal to one month's rent",
      depositAlternative: "Residents may opt for deposit insurance at $15/month instead of traditional deposit"
    }
  },

  leaseTerms: {
    available: [6, 9, 12, 15, 18],
    defaultTerm: 12,
    pricingNote: "Shorter terms (6-9 months) typically have 5-10% premium. Longer terms (15-18 months) may qualify for discounts."
  },

  utilities: {
    residentPays: ["Electric", "Internet/Cable (optional)"],
    propertyPays: ["Water", "Trash", "Sewer"],
    typicalMonthly: {
      electric: "Average $80-120 depending on unit size",
      internet: "$50-100 depending on provider and plan"
    }
  },

  specials: [
    {
      id: "spring-2024",
      active: true,
      title: "Spring Move-In Special",
      description: "Up to $500 off your first full month when you move in by May 31st",
      terms: "Must sign 12+ month lease. Cannot be combined with other offers.",
      expiresDate: "2024-05-31"
    }
  ]
};

export function getFloorPlansByBedrooms(bedrooms) {
  return propertyConfig.floorPlans.filter(plan => plan.bedrooms === bedrooms);
}

export function getPriceRangeForBedrooms(bedrooms) {
  const plans = getFloorPlansByBedrooms(bedrooms);
  if (plans.length === 0) return null;
  
  const minPrice = Math.min(...plans.map(p => p.priceRange.min));
  const maxPrice = Math.max(...plans.map(p => p.priceRange.max));
  
  return { min: minPrice, max: maxPrice };
}

export function formatPropertyInfo() {
  return `
Property: ${propertyConfig.property.name}
Address: ${propertyConfig.property.address}
Phone: ${propertyConfig.property.phone}

Floor Plans Available:
${propertyConfig.floorPlans.map(plan => 
  `- ${plan.name}: ${plan.bedrooms} bed, ${plan.bathrooms} bath, ${plan.sqft.min}-${plan.sqft.max} sqft, $${plan.priceRange.min}-$${plan.priceRange.max}/month`
).join('\n')}

Pet Policy: ${propertyConfig.petPolicy.allowed ? `Pets allowed (max ${propertyConfig.petPolicy.maxPets}, up to ${propertyConfig.petPolicy.weightLimit}). Pet deposit: $${propertyConfig.petPolicy.petDeposit}, Pet rent: $${propertyConfig.petPolicy.petRent} ${propertyConfig.petPolicy.petRentUnit}.` : 'No pets allowed'}

Key Amenities: ${Object.values(propertyConfig.amenities).flat().slice(0, 8).join(', ')}

Current Specials: ${propertyConfig.specials.filter(s => s.active).map(s => s.description).join('; ') || 'None currently'}

Lease Terms: ${propertyConfig.leaseTerms.available.join(', ')} months available
`.trim();
}
