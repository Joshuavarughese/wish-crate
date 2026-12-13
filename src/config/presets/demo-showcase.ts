import { CelebrationConfig } from '../../shared/types/celebration';

/**
 * ============================================================================
 *  SHOWCASE SAMPLE PRESET
 *  Select at build time via: VITE_THEME=christmas-kids VITE_PRESET=demo-showcase npm run build
 *  Or run `npm run configure` to generate a custom preset interactively!
 * ============================================================================
 */
export const EVENT_CONFIG: CelebrationConfig = {
  kidName: 'Mia',
  age: 9,
  occasionLabel: 'A Magical Princess 9th Birthday',
  photoPath: '/kid-photo.jpg',
  treeTheme: 'princess',

  niceListReasons: [
    'Has the brightest, kindest heart and makes everyone smile',
    'Shines like a Christmas star with creativity and sparkle',
    'Brings so much love, giggles, and warmth to our whole family',
  ],

  familyWishes: [
    {
      id: 1,
      from: 'Mom & Dad',
      title: 'A Rose-Gold Box from Mom & Dad',
      message:
        'Happy 9th Birthday, sweet Mia! Watching you grow into such a kind, confident, and sparkling young lady is our greatest Christmas gift. We love you to the stars and back!',
      boxColor: 'linear-gradient(145deg, #db2777, #9d174d)',
      ribbonColor: '#ffd970',
    },
    {
      id: 2,
      from: 'Grandma & Grandpa',
      title: 'A Lavender Box from Grandma & Grandpa',
      message:
        'Wishing our favorite 9-year-old princess a year bursting with magic, sweet surprises, and giant birthday cake slices!',
      boxColor: 'linear-gradient(145deg, #9333ea, #6b21a8)',
      ribbonColor: '#f5f5f5',
    },
    {
      id: 3,
      from: 'Uncle Sam & Aunt Lily',
      title: 'An Emerald Box from Uncle Sam & Aunt Lily',
      message:
        'Happy Birthday, Mia! Wishing you endless laughter, big adventures, and a Merry Christmas season ahead!',
      boxColor: 'linear-gradient(145deg, #059669, #065f46)',
      ribbonColor: '#f5f5f5',
    },
    {
      id: 4,
      from: 'Santa Claus',
      title: 'A Champagne-Gold Box from Santa Claus',
      message:
        'Ho Ho Ho! You are officially Queen of the Nice List, Mia! Keep dreaming big and sparkling bright all year long!',
      boxColor: 'linear-gradient(145deg, #d97706, #92400e)',
      ribbonColor: '#fef08a',
    },
  ],

  grandSurpriseTitle: 'Your Princess Birthday Treasure Awaits!',
  grandSurpriseMessage:
    'Look under the real Christmas tree (or ask Mom & Dad!) — your special 9th Birthday surprise is waiting for you right now!',
  signedBy: 'Santa Claus, Rudolph & All Your Family',
  birthdaySongUrl:
    'https://cms-artifacts.motionarray.com/content/motion-array/910500/Happy_Birthday_Funk_mp3.mp3?Expires=2003732934799&Key-Pair-Id=K2ZDLYDZI2R1DF&Signature=UfNIjMd0JJ9KZFJGbg-0pqbB3CyOIxEaHskfS8Yr0DLVmokIXeA03OOnhjcN6M0Yj2XLl-6ZjH9fR-oGLH773Ta1NkZus0XbiWZ-qB-QgK-YWguCAZu6JvqImumeIJZkKRVchvV57E4T5Zja7g3Rn8RkJzHM3sPQE2SpSLqMOuCEC8~ybuyyHVs58swAfFuHkqce3brSBWWQjSDijWCM8KCYAi84L-QyLWDPTIU-XFrqP8uY87fn3R5314v3Q6P3cQLxvbtd5EcCcUIOdt-6FqZvDJlGWSvy1u7JWnlL-O8gy24LDVwNIDr1LNrYG5i9MohwqluBzHCxJebrhx43tg__',
  santaLetterGreeting: 'Dearest Mia,',
  santaLetterBody:
    'Rudolph and I flew across the starry pink-and-gold midnight sky as fast as our sleigh could go, because we heard today is your 9th Birthday! All the elves in the North Pole Workshop tied pink ribbons on the presents just to celebrate you. Keep sparkling with kindness and big dreams — this year is going to be your most magical adventure yet!',
  personalLetterFrom: 'Mom & Dad',
  personalLetterGreeting: 'Dearest Princess Mia,',
  personalLetterBody:
    'Happy 9th Birthday! We are so blessed to have you in our lives. Your smile brightens every room, and your spirit fills our home with joy. We are incredibly proud of the kind, smart, and wonderful person you are becoming. Always remember how much you are loved, today and always.',
  bibleVerse:
    'The Lord bless you and keep you; the Lord make his face shine upon you and be gracious to you; the Lord turn his face toward you and give you peace.',
  bibleReference: 'Numbers 6:24–26',
  bibleBlessingNote:
    'May God’s love, joy, and grace surround you on your 9th birthday and every day as you shine!',
};
