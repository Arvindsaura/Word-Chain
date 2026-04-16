// Avatar collection using DiceBear Adventurer style
// These generate unique, cartoon-style SVG avatars

const seeds = [
  'Felix', 'Aneka', 'Milo', 'Luna', 'Oscar', 'Zara',
  'Jasper', 'Nova', 'Kai', 'Aria', 'Leo', 'Maya',
  'Rex', 'Ivy', 'Axel', 'Cleo', 'Dash', 'Fern',
  'Hugo', 'Jade', 'Knox', 'Lily', 'Max', 'Nala',
];

export const avatars = seeds.map(
  (seed) => `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=transparent`
);

// Fallback avatars with different styles
export const fallbackAvatars = seeds.map(
  (seed) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=transparent`
);

export default avatars;
