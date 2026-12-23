import blenderSageImg from '../assets/images/blender_sage_1798056073982.jpg';
import blenderBasaltImg from '../assets/images/blender_basalt_1798056074296.jpg';
import blenderGlacierImg from '../assets/images/blender_glacier_1798056074753.jpg';
import beforeFruitsImg from '../assets/images/blender_before_fruits_1798056076705.jpg';
import afterSmoothieImg from '../assets/images/blender_after_smoothie_1798056077779.jpg';
import type { ProductFinish, SingleProductData } from '../utils/store';

export const BLEND_MEDIA = {
  before: beforeFruitsImg,
  after: afterSmoothieImg,
};

export const BLENDER_FINISHES: ProductFinish[] = [
  {
    id: 'sage',
    name: 'Sage Green',
    swatchHex: '#6F7F64',
    image: blenderSageImg,
    imageAlt:
      'Pulse portable blender with matte sage green base, clear jar, and black travel lid',
    tagline: 'Soft matte finish inspired by natural mineral tones.',
  },
  {
    id: 'basalt',
    name: 'Basalt Black',
    swatchHex: '#202221',
    image: blenderBasaltImg,
    imageAlt:
      'Pulse portable blender with matte basalt black base, clear jar, and black travel lid',
    tagline: 'Understated dark finish with a subtle non-slip grip.',
  },
  {
    id: 'glacier',
    name: 'Ice White',
    swatchHex: '#DFDFDB',
    image: blenderGlacierImg,
    imageAlt:
      'Pulse portable blender with matte ice white base, brushed steel ring, and clear jar',
    tagline: 'Clean bright finish accented with a brushed steel collar.',
  },
];

export const BLENDER_PRODUCT: SingleProductData = {
  name: 'Portable Blender',
  rating: 4.9,
  reviewCount: 318,
  description:
    'Cordless, powerful, and built to move. Six stainless steel blades crush frozen fruit and ice in 40 seconds with a USB-C battery ready for your daily routine.',
  metaHighlights: ['20,000 RPM', 'USB-C Battery', 'BPA-free Tritan'],
  sizes: [
    { label: '15 oz', price: 49, weight: '16.2 oz', scale: 0.96 },
    { label: '20 oz', price: 59, weight: '18.1 oz', scale: 1.03 },
  ],
  features: [
    {
      metric: '20,000 RPM',
      title: '6 stainless steel blades',
      description:
        'A three-dimensional blade assembly pulls ingredients downward for smooth, lump-free shakes and smoothies.',
    },
    {
      metric: '15 blends',
      title: 'Rechargeable USB-C battery',
      description:
        'A 2,000 mAh lithium cell with fast USB-C charging keeps up for up to two weeks on a single charge.',
    },
    {
      metric: '40 seconds',
      title: 'Effortless self-cleaning',
      description:
        'Add water and a drop of soap, press the power button twice, and rinse clean in seconds.',
    },
  ],
  specs: [
    { label: 'Capacity', value: '15 oz (450 ml) or 20 oz (600 ml)' },
    { label: 'Blades', value: '6-point 304 stainless steel' },
    { label: 'Motor speed', value: '20,000 RPM' },
    { label: 'Battery', value: '2,000 mAh (up to 15 blends per charge)' },
    { label: 'Charging', value: 'USB-C · 3 hours full charge' },
    { label: 'Jar material', value: 'BPA-free crystal Tritan' },
    { label: 'Warranty', value: '12-month direct replacement' },
  ],
};
