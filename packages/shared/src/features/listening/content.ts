/**
 * Listening practice, A1 to C2: dictation sentences to hear and type, and
 * short talks with questions. Learners hear the teacher's voice only; the
 * words are shown after they answer.
 */

import type { EnglishLevel } from "../auth/types";

export const DICTATIONS: Record<EnglishLevel, string[]> = {
  A1: [
    "My name is Anna and I am from Spain.",
    "The shop opens at nine.",
    "I have two brothers and one sister.",
    "Can you help me, please?",
    "We eat dinner at seven o'clock.",
  ],
  A2: [
    "I went to the cinema with my friends last night.",
    "The train to the airport leaves every twenty minutes.",
    "She doesn't like coffee, so she usually drinks tea.",
    "Could you tell me where the nearest bank is?",
    "It was raining, so we stayed at home.",
  ],
  B1: [
    "I've been working here for about three years now.",
    "If it's sunny tomorrow, we're going to have a picnic.",
    "The meeting has been moved to Thursday afternoon.",
    "I'd rather walk than wait for the bus in this traffic.",
    "He promised he would call me back, but he never did.",
  ],
  B2: [
    "Despite the delay, the project was finished on time.",
    "I wish I had studied harder when I was at school.",
    "The new policy will affect everyone who works remotely.",
    "She suggested that we should book the tickets in advance.",
    "Had I known about the traffic, I would have left earlier.",
  ],
  C1: [
    "The figures suggest that demand will rise considerably next year.",
    "Not only did he apologise, but he also offered to pay for the damage.",
    "It's widely believed that the decision was made far too hastily.",
    "Whatever the outcome, we should be proud of what we've achieved.",
    "The report draws attention to a number of serious shortcomings.",
  ],
  C2: [
    "Seldom have I seen such a remarkable turnaround in so short a time.",
    "The proposal, while ambitious, fails to account for rising costs.",
    "Were the regulations to change, the industry would face upheaval.",
    "Her argument, compelling though it was, rested on shaky assumptions.",
    "It remains to be seen whether the reforms will have any lasting effect.",
  ],
};

export interface ListeningQuestion {
  question: string;
  options: string[];
  /** Index of the right option. */
  answer: number;
  why: string;
}

export interface ListeningQuiz {
  id: string;
  title: string;
  level: EnglishLevel;
  /** Played one after the other, like a short talk. */
  lines: string[];
  questions: ListeningQuestion[];
}

export const LISTENING_QUIZZES: ListeningQuiz[] = [
  {
    id: "new-flat",
    title: "A new flat",
    level: "A1",
    lines: [
      "Hi, I'm Tom. I live in a new flat in the city centre.",
      "It's small, but it's very nice. It has one bedroom and a big kitchen.",
      "I like cooking, so the kitchen is my favourite room.",
      "My flat is near my office, so I walk to work every day.",
    ],
    questions: [
      { question: "Where is Tom's flat?", options: ["Near the sea", "In the city centre", "In a small village"], answer: 1, why: "He says: \"I live in a new flat in the city centre.\"" },
      { question: "What is Tom's favourite room?", options: ["The bedroom", "The living room", "The kitchen"], answer: 2, why: "He likes cooking, so the kitchen is his favourite room." },
      { question: "How does Tom go to work?", options: ["He walks", "By bus", "By car"], answer: 0, why: "His flat is near his office, so he walks to work." },
    ],
  },
  {
    id: "holiday-plans",
    title: "Holiday plans",
    level: "A2",
    lines: [
      "Next month, my sister and I are going to Italy for a week.",
      "We're flying to Rome on Saturday morning, and we're staying in a small hotel near the old town.",
      "My sister wants to visit museums, but I'm more interested in the food.",
      "On the last two days, we're taking the train to the coast to relax on the beach.",
    ],
    questions: [
      { question: "How long is the holiday?", options: ["A weekend", "A week", "A month"], answer: 1, why: "They are going \"for a week\"." },
      { question: "What does the speaker want to do most?", options: ["Visit museums", "Go shopping", "Try the food"], answer: 2, why: "\"I'm more interested in the food.\"" },
      { question: "How will they get to the coast?", options: ["By train", "By plane", "By car"], answer: 0, why: "\"We're taking the train to the coast.\"" },
    ],
  },
  {
    id: "voicemail",
    title: "A voicemail from work",
    level: "B1",
    lines: [
      "Hi Maria, it's David from the office. I'm calling about tomorrow's training session.",
      "Unfortunately, the room we booked isn't available, so we've moved it to the second floor, room two-oh-four.",
      "It still starts at ten, but it'll finish half an hour later than planned, at one thirty.",
      "Could you let the rest of the team know? Thanks a lot, speak soon.",
    ],
    questions: [
      { question: "Why is David calling?", options: ["To cancel the training", "To change the training room", "To change the training day"], answer: 1, why: "The booked room isn't available, so the session moved to room 204." },
      { question: "When does the training finish now?", options: ["At one o'clock", "At twelve thirty", "At one thirty"], answer: 2, why: "It finishes half an hour later than planned, at one thirty." },
      { question: "What does David ask Maria to do?", options: ["Tell the team", "Book a new room", "Call him back"], answer: 0, why: "\"Could you let the rest of the team know?\"" },
    ],
  },
  {
    id: "four-day-week",
    title: "The four-day week",
    level: "B2",
    lines: [
      "Last year, our company tried a four-day working week for six months.",
      "To be honest, I expected productivity to drop, but it actually went up slightly.",
      "People took fewer sick days, and most said they felt far less stressed.",
      "The main challenge was customer service, since clients still expected us to be available on Fridays, so we had to set up a rota.",
    ],
    questions: [
      { question: "What did the speaker expect at first?", options: ["That productivity would fall", "That people would leave", "That costs would rise"], answer: 0, why: "\"I expected productivity to drop\", but it went up slightly." },
      { question: "Which result is mentioned?", options: ["More sick days", "Less stress", "Longer meetings"], answer: 1, why: "Most people said they felt far less stressed, and took fewer sick days." },
      { question: "Why was a rota needed?", options: ["Staff wanted Fridays off", "Clients expected service on Fridays", "The office closed on Fridays"], answer: 1, why: "Clients still expected the company to be available on Fridays." },
    ],
  },
  {
    id: "city-bikes",
    title: "A bike-sharing scheme",
    level: "C1",
    lines: [
      "When the city launched its bike-sharing scheme, critics predicted it would be a costly failure.",
      "Within two years, however, it had become one of the most heavily used schemes in the country, largely because the bikes were cheap and stations were placed near train stops.",
      "That said, the scheme isn't without its problems: vandalism remains an issue, and bikes tend to pile up in the city centre in the morning, leaving outer areas short.",
      "Officials are now considering offering small discounts to riders who return bikes to emptier stations.",
    ],
    questions: [
      { question: "What was the main reason for the scheme's success?", options: ["Strong advertising", "Low prices and good station locations", "A ban on cars in the centre"], answer: 1, why: "It succeeded \"largely because the bikes were cheap and stations were placed near train stops\"." },
      { question: "What problem happens in the morning?", options: ["Bikes run out in the centre", "Bikes collect in the centre", "Stations close early"], answer: 1, why: "Bikes pile up in the centre, leaving outer areas short." },
      { question: "What are officials thinking about doing?", options: ["Raising prices", "Adding more stations in the centre", "Rewarding riders who move bikes to emptier stations"], answer: 2, why: "They are considering discounts for returning bikes to emptier stations." },
    ],
  },
  {
    id: "memory",
    title: "How memory works",
    level: "C2",
    lines: [
      "We tend to think of memory as a kind of recording, faithfully stored and replayed on demand.",
      "Yet research suggests that each time we recall an event, we reconstruct it, and in doing so, subtly alter it.",
      "This explains why eyewitnesses can be utterly convinced of details that turn out to be false, without any intention to deceive.",
      "Paradoxically, then, the memories we revisit most often may well be the least accurate.",
    ],
    questions: [
      { question: "What common belief does the speaker challenge?", options: ["That memory is like a recording", "That memory improves with age", "That we forget most events"], answer: 0, why: "We think of memory as a recording, but recall actually reconstructs it." },
      { question: "Why do eyewitnesses sometimes give false details?", options: ["They want to deceive", "Recalling an event changes it", "They weren't paying attention"], answer: 1, why: "Each recall reconstructs and subtly alters the memory, with no intention to deceive." },
      { question: "What is the paradox at the end?", options: ["Old memories are the clearest", "Memories we recall most may be least accurate", "Forgetting helps us learn"], answer: 1, why: "The memories we revisit most often may be the least accurate." },
    ],
  },
];

/** The quiz for a level. */
export function quizFor(level: EnglishLevel): ListeningQuiz {
  return LISTENING_QUIZZES.find((quiz) => quiz.level === level) ?? LISTENING_QUIZZES[0];
}
