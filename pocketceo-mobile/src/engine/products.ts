import type { IndustryType } from './types';

/**
 * Product definitions for each industry
 */

export interface ProductDefinition {
  id: string;
  name: string;
  description?: string; // Optional flavor text
}

export const PRODUCTS_BY_INDUSTRY: Record<IndustryType, ProductDefinition[]> = {
  tech_startup: [
    {
      id: 'dating_app_elderly',
      name: 'a dating app for the elderly',
    },
    {
      id: 'instagram_pets',
      name: 'Instagram for pet photos only',
    },
  ],
  ecommerce: [
    {
      id: 'mushroom_drinks',
      name: 'mushroom-based energy drinks',
    },
    {
      id: 'bee_venom_cream',
      name: 'bee venom foot cream',
    },
  ],
  media_company: [
    {
      id: 'fish_documentaries',
      name: 'documentaries about fish',
    },
    {
      id: 'pet_streaming',
      name: 'a streaming service for pets',
    },
  ],
  manufacturing: [
    {
      id: 'smart_toilet_seats',
      name: 'smart toilet seats',
    },
    {
      id: 'sustainable_rubber_gloves',
      name: 'sustainable rubber gloves',
    },
  ],
};

/**
 * Get product definition by ID
 */
export function getProductById(productId: string): ProductDefinition | undefined {
  for (const products of Object.values(PRODUCTS_BY_INDUSTRY)) {
    const product = products.find(p => p.id === productId);
    if (product) return product;
  }
  return undefined;
}

/**
 * Get products for a specific industry
 */
export function getProductsForIndustry(industry: IndustryType): ProductDefinition[] {
  return PRODUCTS_BY_INDUSTRY[industry];
}


