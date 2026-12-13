export type TreeLightTheme = 'princess' | 'golden' | 'candy' | 'rainbow';

export interface FamilyWish {
  id: number;
  from: string;
  title: string;
  message: string;
  boxColor: string;
  ribbonColor: string;
}

export interface CelebrationConfig {
  kidName: string;
  age: number;
  occasionLabel: string;
  photoPath: string;
  treeTheme: TreeLightTheme;
  niceListReasons: string[];
  familyWishes: FamilyWish[];
  grandSurpriseTitle: string;
  grandSurpriseMessage: string;
  signedBy: string;
  birthdaySongUrl: string;
  santaLetterGreeting: string;
  santaLetterBody: string;
  personalLetterFrom: string;
  personalLetterGreeting: string;
  personalLetterBody: string;
  bibleVerse: string;
  bibleReference: string;
  bibleBlessingNote: string;
}
