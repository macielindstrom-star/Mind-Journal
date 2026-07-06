export const DAILY_PROMPTS: string[] = [
  "What made you smile today, even for just a moment?",
  "What is one thing you're grateful for right now?",
  "Describe a recent moment when you felt truly at peace.",
  "What's been weighing on your mind lately? Let it out here.",
  "What's one small act of kindness you could do for yourself today?",
  "What does rest look like for you? Are you getting enough of it?",
  "What's something you've been avoiding, and why?",
  "Write about a person who makes you feel safe and supported.",
  "What are three things your body did for you today?",
  "What is a belief you hold about yourself that you'd like to change?",
  "Describe your ideal peaceful morning.",
  "What's one thing you've learned about yourself this week?",
  "What does your inner critic say most often? What would you say back?",
  "What activity makes you lose track of time in a good way?",
  "Write about a challenge you've overcome that you're proud of.",
  "What boundaries are you finding hard to maintain right now?",
  "What emotion have you been feeling most this week?",
  "If you could give your younger self one piece of advice, what would it be?",
  "What does courage look like for you today?",
  "Write about a place where you always feel better.",
  "What connections are nourishing you right now?",
  "What are you hoping for in the next month?",
  "How do you talk to yourself when things go wrong?",
  "What does a good day look like for you?",
  "What's something you need to forgive yourself for?",
  "Describe a moment this week when you felt truly yourself.",
  "What are you ready to let go of?",
  "Write about something beautiful you noticed today.",
  "What would you do if you weren't afraid?",
  "How has your relationship with yourself grown recently?",
];

export function getTodaysPrompt(): string {
  const start = new Date(new Date().getFullYear(), 0, 0);
  const dayOfYear = Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24));
  return DAILY_PROMPTS[dayOfYear % DAILY_PROMPTS.length];
}
