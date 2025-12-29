import { ArtStyle, CalendarMonth } from './types';

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export const ART_STYLES: ArtStyle[] = [
  {
    id: 'chibi-cute',
    name: 'Chibi Tiny-Town',
    description: 'Adorable big-headed characters in a 3D toy world',
    prompt: 'Transform this image into a super cute chibi character style, oversized heads, tiny bodies, vibrant 3D rendering, toy-like textures, soft studio lighting, Pixar-style eyes.',
    thumbnailUrl: 'https://picsum.photos/id/102/200/200'
  },
  {
    id: 'ghibli-anime',
    name: 'Ghibli Dreams',
    description: 'Nostalgic hand-painted anime aesthetic',
    prompt: 'Transform this image into a Studio Ghibli anime style painting, lush green landscapes, soft watercolor textures, hand-drawn look, nostalgic and peaceful atmosphere.',
    thumbnailUrl: 'https://picsum.photos/id/103/200/200'
  },
  {
    id: 'kawaii-clay',
    name: 'Kawaii Clay',
    description: 'Soft pastel plasticine and felt textures',
    prompt: 'Transform this image into a handcrafted kawaii clay style, soft pastel colors, smooth plasticine surfaces, adorable expressions, miniature stop-motion set look.',
    thumbnailUrl: 'https://picsum.photos/id/104/200/200'
  },
  {
    id: 'retro-pixel',
    name: '8-Bit Adventure',
    description: 'Classic retro game pixel art',
    prompt: 'Transform this image into a high-quality 16-bit pixel art style, vibrant retro game colors, detailed sprites, nostalgic video game aesthetic.',
    thumbnailUrl: 'https://picsum.photos/id/152/200/200'
  },
  {
    id: 'toy-box',
    name: '3D Toy Box',
    description: 'Shiny vinyl collectible figure style',
    prompt: 'Transform this image into a Funko Pop or vinyl collectible figure style, smooth glossy surfaces, simple features, 3D character design, collectible toy aesthetic.',
    thumbnailUrl: 'https://picsum.photos/id/111/200/200'
  },
  {
    id: 'crayon-magic',
    name: 'Crayon Magic',
    description: 'Whimsical children\'s book illustration',
    prompt: 'Transform this image into a whimsical children\'s book illustration, crayon and colored pencil textures, messy lines, joyful and artistic, hand-drawn with love.',
    thumbnailUrl: 'https://picsum.photos/id/133/200/200'
  }
];

export const getInitialMonths = (): CalendarMonth[] => MONTH_NAMES.map((name, index) => ({
  index,
  name,
  imageFile: null,
  previewUrl: null,
  generatedImageUrl: null,
  status: 'empty'
}));
