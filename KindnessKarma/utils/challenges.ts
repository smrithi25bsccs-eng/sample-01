export type ChallengeCategory =
  | 'Community'
  | 'Friends & Family'
  | 'Gratitude'
  | 'Environment'
  | 'Self-Kindness';

export type ChallengeDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface KindnessChallenge {
  id: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  difficulty: ChallengeDifficulty;
  karmaPoints: number;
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
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-3',
    title: 'Hold the Door & Smile',
    description:
      'Take an extra moment to hold the door open and offer a warm smile to someone behind you.',
    category: 'Community',
    difficulty: 'Easy',
    karmaPoints: 10,
    isCompleted: false,
  },
  {
    id: 'challenge-4',
    title: 'Check In on Someone Quiet',
    description:
      'Reach out to someone you have not spoken with in a while and ask how they are really doing.',
    category: 'Friends & Family',
    difficulty: 'Medium',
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
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-6',
    title: 'Pick Up Stray Litter',
    description:
      'Safely pick up at least five pieces of litter in your neighborhood or local park and dispose of them properly.',
    category: 'Environment',
    difficulty: 'Medium',
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-7',
    title: 'Share a Warm Drink',
    description:
      'Buy or make a coffee, tea, or snack for a coworker, classmate, or neighbor.',
    category: 'Community',
    difficulty: 'Medium',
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
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-9',
    title: 'Help With a Chore',
    description:
      'Take over a household or shared chore without being asked so someone else can rest.',
    category: 'Friends & Family',
    difficulty: 'Medium',
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-10',
    title: 'Practice Self-Compassion',
    description:
      'Take 15 minutes for a screen-free break and speak to yourself with the same kindness you offer a friend.',
    category: 'Self-Kindness',
    difficulty: 'Easy',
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
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-13',
    title: 'Reduce Single-Use Plastic',
    description:
      'Go the entire day using reusable bags, bottles, and containers instead of single-use plastics.',
    category: 'Environment',
    difficulty: 'Medium',
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-14',
    title: 'Listen Without Interrupting',
    description:
      'Have a conversation today where you focus completely on listening without checking your phone or interrupting.',
    category: 'Friends & Family',
    difficulty: 'Medium',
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
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-16',
    title: 'Plant or Water Something Green',
    description:
      'Water a neglected plant, plant seeds, or care for a green space in your home or community.',
    category: 'Environment',
    difficulty: 'Easy',
    karmaPoints: 15,
    isCompleted: false,
  },
  {
    id: 'challenge-17',
    title: 'Call a Relative',
    description:
      'Call a parent, grandparent, or relative just to hear their voice and catch up.',
    category: 'Friends & Family',
    difficulty: 'Medium',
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
    karmaPoints: 50,
    isCompleted: false,
  },
  {
    id: 'challenge-19',
    title: 'Forgive a Small Mistake',
    description:
      'Let go of a minor frustration today—whether toward yourself or someone else—with patience and grace.',
    category: 'Self-Kindness',
    difficulty: 'Medium',
    karmaPoints: 25,
    isCompleted: false,
  },
  {
    id: 'challenge-20',
    title: 'Cook or Share a Meal',
    description:
      'Prepare a meal or baked treat and share it with a neighbor, friend, or family member.',
    category: 'Friends & Family',
    difficulty: 'Hard',
    karmaPoints: 40,
    isCompleted: false,
  },
];
