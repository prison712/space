export const products = [
  {
    id: 'series-a-01',
    name: 'A-Series Luxury Capsule',
    model: 'VLEGI-A1',
    series: 'A-Series',
    price: '$45,000',
    image: '/assets/images/series-a-hero.webp',
    category: 'Luxury',
    specs: {
      area: '38m²',
      size: '11.5 x 3.3 x 3.2m',
      occupancy: '2-4 Persons',
      windResistance: 'Level 12',
    },
    features: ['Double-layer Tempered Glass', 'Smart Home System', 'Floor Heating', 'Bathroom Suite'],
    badge: 'HOT',
    rating: 5,
    reviews: 24,
    description: 'The pinnacle of modular luxury living. Perfect for high-end resort placement.',
    description_cn: '模块化奢华居住的巅峰之作。非常适合高端度假村安置。'
  },
  {
    id: 'series-t-01',
    name: 'T-Series Terrace Capsule',
    model: 'VLEGI-T1',
    series: 'T-Series',
    price: '$32,000',
    image: '/assets/images/series-t-hero.webp',
    category: 'Compact',
    specs: {
      area: '28m²',
      size: '8.5 x 3.3 x 3.2m',
      occupancy: '2 Persons',
      windResistance: 'Level 12',
    },
    features: ['Panoramic Balcony', 'Eco-friendly Materials', 'Quick Installation', 'Solar Ready'],
    badge: 'NEW',
    rating: 4.8,
    reviews: 18,
    description: 'Optimized for view-intensive sites with a dedicated observation terrace.',
    description_cn: '专为景观密集型场地优化，配备专用观景露台。'
  },
  {
    id: 'series-a-02',
    name: 'A-Series Sky Capsule',
    model: 'VLEGI-A2',
    series: 'A-Series',
    price: '$52,000',
    image: '/assets/images/placeholder.svg',
    category: 'Luxury',
    specs: {
      area: '42m²',
      size: '12.5 x 3.5 x 3.3m',
      occupancy: '4 Persons',
      windResistance: 'Level 12',
    },
    features: ['Skylight View', 'Premium Acoustic Insulation', 'Smart Lighting', 'Gourmet Kitchenette'],
    badge: 'PREMIUM',
    rating: 5,
    reviews: 12,
    description: 'Expanded living space with panoramic skylights for stargazing.',
    description_cn: '扩展的居住空间，配有全景天窗，适合观星。'
  },
  {
    id: 'series-v-01',
    name: 'V-Series Eco Capsule',
    model: 'VLEGI-V1',
    series: 'V-Series',
    price: '$28,000',
    image: '/assets/images/hero-fallback.jpg',
    category: 'Eco',
    specs: {
      area: '22m²',
      size: '7.0 x 3.1 x 3.0m',
      occupancy: '2 Persons',
      windResistance: 'Level 10',
    },
    features: ['Solar Integration', 'Water Recycling', 'Modular Storage', 'Minimalist Design'],
    badge: 'ECO',
    rating: 4.7,
    reviews: 31,
    description: 'Minimalist, eco-friendly living without compromising on technology.',
    description_cn: '简约环保的生活方式，且不牺牲技术感。'
  }
];

export const categories = [
  { id: 'luxury', name: 'Luxury Living', label_cn: '奢华居住', image: '/assets/images/series-a-hero.webp' },
  { id: 'compact', name: 'Compact Suite', label_cn: '紧凑套房', image: '/assets/images/series-t-hero.webp' },
  { id: 'eco', name: 'Eco-Friendly', label_cn: '绿色环保', image: '/assets/images/hero-fallback.jpg' }
];
