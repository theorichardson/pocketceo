import type { IndustryType } from './types';

/**
 * Industry-specific terminology mapping
 * Maps generic terms to industry-appropriate equivalents
 */

type TerminologyMap = Record<string, string>;

export const TERMINOLOGY_MAPS: Record<IndustryType, TerminologyMap> = {
  tech_startup: {
    // Tech uses standard startup terminology
    'CTO': 'CTO',
    'CFO': 'CFO',
    'product': 'product',
    'customer': 'user',
    'customers': 'users',
    'launch': 'launch',
    'launched': 'launched',
    'inventory': 'infrastructure',
    'supplier': 'vendor',
    'shipping': 'deployment',
  },
  
  ecommerce: {
    // E-commerce uses physical product terminology
    'CTO': 'Head of Operations',
    'CFO': 'CFO',
    'product': 'product',
    'customer': 'customer',
    'customers': 'customers',
    'launch': 'launch',
    'launched': 'launched',
    'inventory': 'inventory',
    'supplier': 'supplier',
    'shipping': 'shipping',
  },
  
  media_company: {
    // Media uses content/creative terminology
    'CTO': 'Creative Director',
    'CFO': 'CFO',
    'product': 'content',
    'customer': 'viewer',
    'customers': 'viewers',
    'launch': 'premiere',
    'launched': 'premiered',
    'inventory': 'content library',
    'supplier': 'creator',
    'shipping': 'publishing',
  },
  
  manufacturing: {
    // Manufacturing uses production/industrial terminology
    'CTO': 'VP of Engineering',
    'CFO': 'CFO',
    'product': 'product',
    'customer': 'customer',
    'customers': 'customers',
    'launch': 'production launch',
    'launched': 'started production',
    'inventory': 'inventory',
    'supplier': 'supplier',
    'shipping': 'shipping',
  },
};

/**
 * Apply industry-specific terminology to text
 * Replaces generic terms with industry-appropriate equivalents
 * 
 * Note: This is a simple word replacement. For MVP, we keep it minimal.
 * Future versions could use more sophisticated NLP or template systems.
 */
export function applyIndustryTerminology(text: string, industry: IndustryType): string {
  if (!text || !industry) return text;
  
  const terminologyMap = TERMINOLOGY_MAPS[industry];
  let result = text;
  
  // Replace each term (case-sensitive for now to avoid false positives)
  for (const [genericTerm, industryTerm] of Object.entries(terminologyMap)) {
    if (genericTerm === industryTerm) continue; // Skip if same
    
    // Use word boundaries to avoid partial matches
    const regex = new RegExp(`\\b${genericTerm}\\b`, 'g');
    result = result.replace(regex, industryTerm);
  }
  
  return result;
}

/**
 * Get industry-specific term for a generic term
 */
export function getIndustryTerm(genericTerm: string, industry: IndustryType): string {
  const terminologyMap = TERMINOLOGY_MAPS[industry];
  return terminologyMap[genericTerm] || genericTerm;
}

/**
 * Check if text should have terminology applied
 * Some text (like character names, specific references) should not be transformed
 */
export function shouldApplyTerminology(text: string, context: 'scenario' | 'outcome' | 'option'): boolean {
  // For MVP, always apply to scenarios and outcomes, optionally to options
  return context === 'scenario' || context === 'outcome';
}


