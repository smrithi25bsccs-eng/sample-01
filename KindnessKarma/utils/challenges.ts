export type ChallengeCategory =
  | 'Helping Others'
  | 'Nature'
  | 'Gratitude'
  | 'Animals'
  | 'Community'
  | 'Friendship';

export const CHALLENGE_CATEGORIES: ChallengeCategory[] = [
  'Helping Others',
  'Nature',
  'Gratitude',
  'Animals',
  'Community',
  'Friendship',
];

export type ChallengeDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface KindnessChallenge {
  id: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  difficulty: ChallengeDifficulty;
  karmaPoints: number;
  requiredKarma: number;
  isCompleted: boolean;
}

export const KINDNESS_CHALLENGES: KindnessChallenge[] = [
  {
    id: 'challenge-1',
    title: 'Send a Genuine Thank-You',
    description:
      'Message a friend, family member, or colleague to thank them for something specific they did recently.',
    category: 'Gratitude',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-2',
    title: 'Compliment a Stranger',
    description:
      'Share an authentic, kind compliment with someone you cross paths with today.',
    category: 'Community',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-3',
    title: 'Hold the Door & Smile',
    description:
      'Take an extra moment to hold the door open and offer a warm smile to someone behind you.',
    category: 'Helping Others',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 10,
    isCompleted: false,
  },
  {
    id: 'challenge-4',
    title: 'Check In on Someone Quiet',
    description:
      'Reach out to a friend you have not spoken with in a while and ask how they are really doing.',
    category: 'Friendship',
    difficulty: 'Medium',
    requiredKarma: 30,
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-5',
    title: 'Leave a Positive Note',
    description:
      'Write an encouraging note for a teammate, roommate, or neighbor to brighten their day.',
    category: 'Gratitude',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-6',
    title: 'Pick Up Stray Litter',
    description:
      'Safely pick up at least five pieces of litter in your neighborhood or local park and dispose of them properly.',
    category: 'Nature',
    difficulty: 'Medium',
    requiredKarma: 30,
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-7',
    title: 'Share a Warm Drink',
    description:
      'Buy or make a coffee, tea, or snack for a coworker, classmate, or neighbor.',
    category: 'Helping Others',
    difficulty: 'Medium',
    requiredKarma: 30,
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-8',
    title: 'Write a Gratitude List',
    description:
      'Write down five things you are grateful for today and share one with someone who helped make it happen.',
    category: 'Gratitude',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-9',
    title: 'Help With a Chore',
    description:
      'Take over a household or shared chore without being asked so someone else can rest.',
    category: 'Helping Others',
    difficulty: 'Medium',
    requiredKarma: 30,
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-10',
    title: 'Put Out Fresh Water for Birds',
    description:
      'Place a clean, shallow bowl of fresh water outside for local birds or stray animals.',
    category: 'Animals',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-11',
    title: 'Donate Unused Items',
    description:
      'Gather clean clothes, books, or household items you no longer need and donate them to a local shelter or charity.',
    category: 'Community',
    difficulty: 'Hard',
    requiredKarma: 60,
    karmaPoints: 40,
    isCompleted: false,
  },
  {
    id: 'challenge-12',
    title: 'Thank a Service Worker',
    description:
      'Make eye contact, smile, and genuinely thank a cashier, delivery driver, or custodian for their work.',
    category: 'Gratitude',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-13',
    title: 'Reduce Single-Use Plastic',
    description:
      'Go the entire day using reusable bags, bottles, and containers instead of single-use plastics.',
    category: 'Nature',
    difficulty: 'Medium',
    requiredKarma: 30,
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-14',
    title: 'Listen Without Interrupting',
    description:
      'Have a conversation with a friend today where you focus completely on listening without checking your phone.',
    category: 'Friendship',
    difficulty: 'Medium',
    requiredKarma: 30,
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-15',
    title: 'Leave a 5-Star Review',
    description:
      'Write a thoughtful, encouraging review for a small local business, cafe, or creator you appreciate.',
    category: 'Community',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-16',
    title: 'Plant or Water Something Green',
    description:
      'Water a neglected plant, plant seeds, or care for a green space in your home or community.',
    category: 'Nature',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-17',
    title: 'Feed or Comfort a Pet',
    description:
      'Spend extra quality time playing with, grooming, or donating treats to a pet or local animal shelter.',
    category: 'Animals',
    difficulty: 'Medium',
    requiredKarma: 30,
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-18',
    title: 'Volunteer an Hour',
    description:
      'Dedicate at least one hour to helping a community group, food bank, or local cause.',
    category: 'Community',
    difficulty: 'Hard',
    requiredKarma: 60,
    karmaPoints: 50,
    isCompleted: false,
  },
  {
    id: 'challenge-19',
    title: 'Celebrate a Friend’s Win',
    description:
      'Send a voice note or message cheering on a friend’s recent achievement, big or small.',
    category: 'Friendship',
    difficulty: 'Easy',
    requiredKarma: 0,
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-20',
    title: 'Cook or Share a Meal',
    description:
      'Prepare a meal or baked treat and share it with a neighbor, friend, or someone in need.',
    category: 'Helping Others',
    difficulty: 'Hard',
    requiredKarma: 60,
    karmaPoints: 40,
    isCompleted: false,
  },
];
