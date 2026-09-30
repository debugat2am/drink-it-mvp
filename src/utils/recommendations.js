import { PRODUCTS } from '../data/products';

export const OCCASIONS = [
  {
    id: 'Need energy',
    label: 'Need Energy',
    emoji: '⚡',
    subtitle: 'High caffeine & electrolyte kicks for sluggish hours',
    rationale: 'Prioritizing taurine, cold brews, and high-octane vitality drinks.',
    badgeColor: '#F59E0B'
  },
  {
    id: 'Studying',
    label: 'Deep Focus & Study',
    emoji: '📚',
    subtitle: 'Clean sustained alertness without the jitters',
    rationale: 'Curated dark roasts, cold brews, matcha, and ginger tea for exam crunches.',
    badgeColor: '#6366F1'
  },
  {
    id: 'Refreshing',
    label: 'Instant Refreshment',
    emoji: '🍋',
    subtitle: 'Crisp citrus, sparkling fizzes & ice hydration',
    rationale: 'High hydration index: fresh mint lemonades, cold-pressed orange, and iced teas.',
    badgeColor: '#10B981'
  },
  {
    id: 'Sweet craving',
    label: 'Sweet Tooth Craving',
    emoji: '🍫',
    subtitle: 'Decadent dessert shakes & velvety frappés',
    rationale: 'Rich Belgian mudshakes, thick mango cream, and sweet cold foams.',
    badgeColor: '#EC4899'
  },
  {
    id: 'Chilling',
    label: 'Casual Chilling',
    emoji: '🎧',
    subtitle: 'Smooth sippers for music, gaming & movie nights',
    rationale: 'Slow-sipping artisan cold brews, cutting chai flasks, and botanical coolers.',
    badgeColor: '#8B5CF6'
  },
  {
    id: 'Party',
    label: 'House Party & Vibing',
    emoji: '🎉',
    subtitle: 'Aesthetic mocktails, craft fizzes & shareable cans',
    rationale: 'Vibrant botanical fizzes, craft ginger beers, and energy mixers.',
    badgeColor: '#F43F5E'
  },
  {
    id: 'Healthy choice',
    label: 'Guilt-Free & Healthy',
    emoji: '🌿',
    subtitle: 'Cold-pressed raw juices, kombucha & zero-sugar hydration',
    rationale: '100% natural cold-pressed juices, pure tender coconut, and live-culture kombucha.',
    badgeColor: '#14B8A6'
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
