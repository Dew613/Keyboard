export const THREE_LETTER_WORDS = [
  'cat', 'dog', 'sun', 'hat', 'pen', 'cup', 'map', 'bed', 'run', 'big',
  'red', 'sky', 'day', 'box', 'car', 'key', 'tea', 'bag', 'man', 'boy',
  'bus', 'top', 'leg', 'arm', 'ear', 'eye', 'ice', 'jam', 'jar', 'job',
  'joy', 'kid', 'lip', 'log', 'mat', 'mom', 'dad', 'mud', 'net', 'nut',
  'oak', 'oil', 'old', 'one', 'owl', 'pan', 'pet', 'pie', 'pig', 'pin',
  'pot', 'rug', 'sea', 'set', 'sit', 'six', 'ten', 'tie', 'tin', 'toy',
  'two', 'van', 'way', 'web', 'wet', 'win', 'yes', 'zip', 'art', 'ask',
];

export const FOUR_LETTER_WORDS = [
  'home', 'book', 'tree', 'hand', 'milk', 'bird', 'fish', 'door', 'love', 'game',
  'time', 'rain', 'wind', 'snow', 'cake', 'desk', 'lamp', 'coat', 'shoe', 'star',
  'moon', 'road', 'park', 'lake', 'hill', 'boat', 'ship', 'farm', 'food', 'rice',
  'soup', 'salt', 'meat', 'corn', 'pear', 'plum', 'blue', 'pink', 'gray', 'gold',
  'warm', 'cool', 'soft', 'hard', 'good', 'kind', 'calm', 'glad', 'hope', 'care',
  'help', 'walk', 'talk', 'read', 'play', 'sing', 'work', 'rest', 'open', 'shut',
  'page', 'word', 'line', 'note', 'name', 'card', 'gift', 'room', 'wall', 'seat',
];

export const FIVE_LETTER_WORDS = [
  'apple', 'chair', 'water', 'house', 'bread', 'plant', 'table', 'smile', 'green', 'light',
  'music', 'paper', 'clock', 'phone', 'radio', 'glass', 'plate', 'spoon', 'knife', 'fruit',
  'grape', 'peach', 'lemon', 'berry', 'honey', 'sugar', 'lunch', 'heart', 'brain', 'voice',
  'world', 'earth', 'river', 'ocean', 'beach', 'cloud', 'storm', 'sunny', 'quiet', 'happy',
  'peace', 'clean', 'fresh', 'sweet', 'night', 'early', 'today', 'month', 'watch', 'shirt',
  'shoes', 'socks', 'glove', 'scarf', 'train', 'plane', 'truck', 'wheel', 'bench', 'store',
  'story', 'letter', 'learn', 'write', 'speak', 'think', 'check', 'start', 'enter', 'space',
];

export const SIX_LETTER_WORDS = [
  'garden', 'family', 'orange', 'window', 'flower', 'friend', 'people', 'simple', 'little', 'school',
  'coffee', 'dinner', 'butter', 'cheese', 'tomato', 'potato', 'carrot', 'banana', 'silver', 'yellow',
  'purple', 'bright', 'gentle', 'honest', 'polite', 'strong', 'summer', 'winter', 'spring', 'autumn',
  'sunday', 'monday', 'friday', 'street', 'bridge', 'corner', 'market', 'office', 'doctor', 'health',
  'letter', 'pencil', 'folder', 'screen', 'button', 'number', 'memory', 'lesson', 'moment', 'minute',
  'second', 'answer', 'pocket', 'jacket', 'pillow', 'mirror', 'camera', 'ticket', 'travel', 'island',
  'forest', 'meadow', 'valley', 'stream', 'planet', 'animal', 'rabbit', 'turtle', 'pigeon', 'basket',
];

export const COMMON_SENTENCES = [
  'The morning sun shines gently through the kitchen window.',
  'Take your time and focus on pressing each key with care.',
  'Fresh coffee and warm bread make a pleasant breakfast.',
  'My friend Margaret lives in a quiet house near the park.',
  'Practice for a few minutes each day to build steady confidence.',
  'The library opens at nine every Monday and Wednesday morning.',
  'Please remember to save your work before closing the window.',
  'A gentle breeze moved across the green garden this afternoon.',
  'Learning a new skill is easier when you take one step at a time.',
  'Bluebirds often sing outside the window during early spring.',
  'Using the Shift key makes it easy to capitalize someone’s name.',
  'You can navigate online forms smoothly by pressing the Tab key.',
];

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateWordRound(lengthType: '3' | '4' | '5' | '6' | 'mixed', count = 30): string[] {
  let pool: string[];
  if (lengthType === '3') pool = THREE_LETTER_WORDS;
  else if (lengthType === '4') pool = FOUR_LETTER_WORDS;
  else if (lengthType === '5') pool = FIVE_LETTER_WORDS;
  else if (lengthType === '6') pool = SIX_LETTER_WORDS;
  else {
    pool = [
      ...THREE_LETTER_WORDS.slice(0, 20),
      ...FOUR_LETTER_WORDS.slice(0, 20),
      ...FIVE_LETTER_WORDS.slice(0, 20),
      ...SIX_LETTER_WORDS.slice(0, 20),
    ];
  }
  const unique = Array.from(new Set(pool));
  return shuffleArray(unique).slice(0, Math.min(count, unique.length));
}

export function generateSentencePrompt(count = 3): string {
  return shuffleArray(COMMON_SENTENCES).slice(0, count).join(' ');
}
