import type { Property } from "@/db/schema";

export function makeProperty(overrides: Partial<Property> = {}): Property {
  return {
    id: "P001",
    address: "1525 Hickory Ln",
    city: "Fort Worth",
    state: "TX",
    zip: "76114",
    propertyType: "Single Family",
    beds: 2,
    baths: 1.5,
    sqft: 1976,
    yearBuilt: 1986,
    lotSqft: 5535,
    listPrice: 156000,
    arvEstimate: 254000,
    repairEstimate: 25000,
    rentEstimateMonthly: 2660,
    daysListed: 28,
    status: "Active",
    source: "Partner Feed",
    createdAt: new Date(0),
    updatedAt: new Date(0),
    ...overrides,
  };
}
