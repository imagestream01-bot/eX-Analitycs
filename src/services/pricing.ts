import { ExamRecord, ExamType, PricingCategory, TimeModifier } from '../types';

export interface PricingTier {
  min: number;
  max: number;
  value: number;
}

export interface PricingRule {
  label: string;
  tiers: PricingTier[];
  specialPrices?: Partial<Record<TimeModifier, number>>;
}

export const PRICING_RULES: Record<PricingCategory, PricingRule> = {
  [PricingCategory.ULTRASSONOGRAFIA_GERAL]: {
    label: 'Ultrassonografia Geral',
    tiers: [
      { min: 0, max: 149, value: 26.00 },
      { min: 150, max: 299, value: 28.00 },
      { min: 300, max: 499, value: 30.00 },
      { min: 500, max: 799, value: 31.00 },
      { min: 800, max: 99999, value: 34.00 },
    ],
    specialPrices: {
      [TimeModifier.NIGHT]: 40.00,
      [TimeModifier.WEEKEND_HOLIDAY]: 40.00
    }
  },
  [PricingCategory.USG_MAMAS]: {
    label: 'USG Mamas',
    tiers: [
      { min: 0, max: 49, value: 30.00 },
      { min: 50, max: 79, value: 31.00 },
      { min: 80, max: 119, value: 33.00 },
      { min: 120, max: 149, value: 34.00 },
      { min: 150, max: 99999, value: 35.00 },
    ],
    specialPrices: {
      [TimeModifier.NIGHT]: 40.00,
      [TimeModifier.WEEKEND_HOLIDAY]: 40.00
    }
  },
  [PricingCategory.USG_DOPPLER]: {
    label: 'USG Doppler',
    tiers: [
      { min: 0, max: 49, value: 43.00 },
      { min: 50, max: 79, value: 45.00 },
      { min: 80, max: 119, value: 47.00 },
      { min: 120, max: 99999, value: 49.00 },
    ],
    specialPrices: {
      [TimeModifier.NIGHT]: 40.00,
      [TimeModifier.WEEKEND_HOLIDAY]: 40.00
    }
  },
  [PricingCategory.ECOCARDIOGRAMA]: {
    label: 'Ecocardiograma',
    tiers: [
      { min: 0, max: 99, value: 50.00 },
      { min: 100, max: 199, value: 52.00 },
      { min: 200, max: 299, value: 54.00 },
      { min: 300, max: 399, value: 55.00 },
      { min: 400, max: 499, value: 55.00 },
      { min: 500, max: 99999, value: 55.00 }
    ],
    specialPrices: {
      [TimeModifier.WEEKEND_HOLIDAY]: 60.00
    }
  },
  [PricingCategory.CAROTIDAS]: {
    label: 'Carótidas e Vertebrais',
    tiers: [
      { min: 0, max: 99, value: 80.00 },
      { min: 100, max: 199, value: 81.00 },
      { min: 200, max: 299, value: 83.00 },
      { min: 300, max: 399, value: 84.00 },
      { min: 400, max: 499, value: 85.00 },
      { min: 500, max: 99999, value: 85.00 }
    ],
    specialPrices: {
      [TimeModifier.WEEKEND_HOLIDAY]: 95.00
    }
  },
  [PricingCategory.DOPPLER_MEMBROS]: {
    label: 'Doppler de Membros',
    tiers: [
      { min: 0, max: 99, value: 60.00 },
      { min: 100, max: 199, value: 61.00 },
      { min: 200, max: 299, value: 62.00 },
      { min: 300, max: 399, value: 63.00 },
      { min: 400, max: 499, value: 65.00 },
      { min: 500, max: 99999, value: 65.00 }
    ],
    specialPrices: {
      [TimeModifier.WEEKEND_HOLIDAY]: 65.00
    }
  },
  [PricingCategory.DEFAULT]: {
    label: 'Valor Fixo / Outros',
    tiers: [],
    specialPrices: {}
  }
};

export interface CategoryStat {
  totalQuantity: number; 
  currentTierValue: number; 
  nextTierValue: number | null; 
  nextTierQuantity: number | null;
  categoryLabel: string;
}

export interface RevenueResult {
  totalRevenue: number;
  recordDetails: { recordId: string, unitPrice: number, total: number }[];
  categoryStats: Record<string, CategoryStat>;
}

export const calculateMonthlyRevenue = (records: ExamRecord[], examTypes: ExamType[]): RevenueResult => {
  const result: RevenueResult = {
    totalRevenue: 0,
    recordDetails: [],
    categoryStats: {}
  };

  const categoryQuantities: Record<string, number> = {};

  records.forEach(record => {
    const type = examTypes.find(t => t.id === record.examTypeId);
    const category = type?.pricingCategory || PricingCategory.DEFAULT;
    
    if (!categoryQuantities[category]) categoryQuantities[category] = 0;
    categoryQuantities[category] += record.quantity;
  });

  records.forEach(record => {
    const type = examTypes.find(t => t.id === record.examTypeId);
    const category = type?.pricingCategory || PricingCategory.DEFAULT;
    const rule = PRICING_RULES[category];
    const totalCategoryVolume = categoryQuantities[category] || 0;

    let unitPrice = type?.value || 0;

    if (category !== PricingCategory.DEFAULT) {
      const specialPrice = rule.specialPrices?.[record.timeModifier];
      
      if (specialPrice) {
        unitPrice = specialPrice;
      } else {
        const tier = rule.tiers.find(t => totalCategoryVolume >= t.min && totalCategoryVolume <= t.max);
        if (tier) {
          unitPrice = tier.value;
        }
      }
    }

    const recordTotal = unitPrice * record.quantity;
    result.totalRevenue += recordTotal;
    result.recordDetails.push({
      recordId: record.id,
      unitPrice,
      total: recordTotal
    });
  });

  Object.keys(categoryQuantities).forEach(cat => {
    if (cat === PricingCategory.DEFAULT) return;
    
    const categoryKey = cat as PricingCategory;
    const rule = PRICING_RULES[categoryKey];
    if (!rule) return;

    const qty = categoryQuantities[cat];
    
    const currentTierIndex = rule.tiers.findIndex(t => qty >= t.min && qty <= t.max);
    const currentTier = rule.tiers[currentTierIndex];
    const nextTier = rule.tiers[currentTierIndex + 1];

    result.categoryStats[cat] = {
      categoryLabel: rule.label,
      totalQuantity: qty,
      currentTierValue: currentTier ? currentTier.value : 0,
      nextTierValue: nextTier ? nextTier.value : null,
      nextTierQuantity: nextTier ? nextTier.min : null
    };
  });

  return result;
};