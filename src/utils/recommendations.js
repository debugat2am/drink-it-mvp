import { PRODUCTS } from '../data/products';

export const OCCASIONS = [
  {
    id: 'Need energy',
    label: 'Need Energy',
    subtitle: 'High caffeine & electrolyte kicks for sluggish hours',
    rationale: 'Prioritizing taurine, cold brews, and high-octane vitality drinks.',
    badgeColor: '#B45309'
  },
  {
    id: 'Studying',
    label: 'Deep Focus & Study',
    subtitle: 'Clean sustained alertness without the jitters',
    rationale: 'Curated dark roasts, cold brews, matcha, and ginger tea for exam crunches.',
    badgeColor: '#4F46E5'
  },
  {
    id: 'Refreshing',
    label: 'Instant Refreshment',
    subtitle: 'Crisp citrus, sparkling fizzes & ice hydration',
    rationale: 'High hydration index: fresh mint lemonades, cold-pressed orange, and iced teas.',
    badgeColor: '#047857'
  },
  {
    id: 'Sweet craving',
    label: 'Sweet Tooth Craving',
    subtitle: 'Decadent dessert shakes & velvety frappés',
    rationale: 'Rich Belgian mudshakes, thick mango cream, and sweet cold foams.',
    badgeColor: '#BE185D'
  },
  {
    id: 'Chilling',
    label: 'Casual Chilling',
    subtitle: 'Smooth sippers for music, gaming & movie nights',
    rationale: 'Slow-sipping artisan cold brews, cutting chai flasks, and botanical coolers.',
    badgeColor: '#7C3AED'
  },
  {
    id: 'Party',
    label: 'House Party & Vibing',
    subtitle: 'Aesthetic mocktails, craft fizzes & shareable cans',
    rationale: 'Vibrant botanical fizzes, craft ginger beers, and energy mixers.',
    badgeColor: '#E11D48'
  },
  {
    id: 'Healthy choice',
    label: 'Guilt-Free & Healthy',
    subtitle: 'Cold-pressed raw juices, kombucha & zero-sugar hydration',
    rationale: '100% natural cold-pressed juices, pure tender coconut, and live-culture kombucha.',
    badgeColor: '#0F766E'
  }
];

export function getRecommendationsByOccasion(occasionId) {
  if (!occasionId) return PRODUCTS.slice(0, 4);

  const matched = PRODUCTS.filter((p) => p.occasions && p.occasions.includes(occasionId));

  // If few matches, fill with top-rated products
  if (matched.length < 4) {
    const others = PRODUCTS.filter((p) => !matched.find((m) => m.id === p.id));
    return [...matched, ...others].slice(0, 6);
  }

  return matched;
}
