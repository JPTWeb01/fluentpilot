/**
 * Ready-made word sets, from beginner to advanced. Each word has a meaning in
 * simple English and an example the learner can read aloud for a score.
 * Words are stored lower-case on the server, so keep them lower-case here.
 */

import type { EnglishLevel } from "../auth/types";

export interface SetWord {
  word: string;
  meaning: string;
  example: string;
}

export interface WordSet {
  id: string;
  title: string;
  level: EnglishLevel;
  summary: string;
  words: SetWord[];
}

export const WORD_SETS: WordSet[] = [
  {
    id: "everyday",
    title: "Everyday life",
    level: "A1",
    summary: "Words for your day, your home and your family.",
    words: [
      { word: "wake up", meaning: "To stop sleeping.", example: "I wake up at seven every day." },
      { word: "breakfast", meaning: "The first meal of the day.", example: "We eat breakfast together." },
      { word: "busy", meaning: "Having a lot to do.", example: "I am very busy today." },
      { word: "tired", meaning: "Needing rest or sleep.", example: "She is tired after work." },
      { word: "neighbor", meaning: "A person who lives next to you.", example: "My neighbor has a big dog." },
      { word: "usually", meaning: "Most of the time.", example: "I usually walk to school." },
      { word: "clean", meaning: "To remove dirt from something.", example: "I clean my room on Sunday." },
      { word: "weekend", meaning: "Saturday and Sunday.", example: "What do you do on the weekend?" },
    ],
  },
  {
    id: "food",
    title: "Food and eating out",
    level: "A1",
    summary: "Order, ask and talk about what you like to eat.",
    words: [
      { word: "hungry", meaning: "Wanting to eat.", example: "I am hungry. Let's eat." },
      { word: "delicious", meaning: "Tasting very good.", example: "This soup is delicious." },
      { word: "menu", meaning: "The list of food in a restaurant.", example: "Can I see the menu, please?" },
      { word: "order", meaning: "To ask for food in a restaurant.", example: "I would like to order a salad." },
      { word: "spicy", meaning: "Hot in taste, like chili.", example: "Is this chicken spicy?" },
      { word: "bill", meaning: "The paper that shows how much to pay.", example: "Can we have the bill, please?" },
      { word: "vegetables", meaning: "Plants we eat, like carrots and beans.", example: "Eat more vegetables." },
      { word: "dessert", meaning: "Sweet food at the end of a meal.", example: "We had cake for dessert." },
    ],
  },
  {
    id: "travel",
    title: "Travel and directions",
    level: "A2",
    summary: "Get around a new city and ask for help.",
    words: [
      { word: "ticket", meaning: "A paper or code that lets you travel.", example: "I bought a train ticket." },
      { word: "luggage", meaning: "The bags you take on a trip.", example: "My luggage is very heavy." },
      { word: "turn left", meaning: "Go to the left side.", example: "Turn left at the bank." },
      { word: "straight", meaning: "Without turning.", example: "Go straight for two blocks." },
      { word: "delayed", meaning: "Later than planned.", example: "Our flight is delayed." },
      { word: "book", meaning: "To reserve a room, seat or table.", example: "I booked a hotel near the beach." },
      { word: "far", meaning: "A long distance away.", example: "Is the station far from here?" },
      { word: "sightseeing", meaning: "Visiting famous places.", example: "We went sightseeing in the old town." },
    ],
  },
  {
    id: "work",
    title: "Work and the office",
    level: "A2",
    summary: "Talk about your job, your tasks and your team.",
    words: [
      { word: "colleague", meaning: "A person you work with.", example: "My colleague helped me today." },
      { word: "deadline", meaning: "The time when work must be finished.", example: "The deadline is on Friday." },
      { word: "schedule", meaning: "A plan of when things happen.", example: "Let me check my schedule." },
      { word: "manager", meaning: "The person who leads a team.", example: "My manager is very kind." },
      { word: "task", meaning: "A piece of work to do.", example: "I finished three tasks this morning." },
      { word: "salary", meaning: "Money you get for your job every month.", example: "The salary is good." },
      { word: "experience", meaning: "Skill you get from doing something.", example: "I have five years of experience." },
      { word: "day off", meaning: "A day when you don't work.", example: "Tomorrow is my day off." },
    ],
  },
  {
    id: "feelings",
    title: "Feelings and opinions",
    level: "B1",
    summary: "Say how you feel and what you think, and why.",
    words: [
      { word: "excited", meaning: "Very happy about something that will happen.", example: "I'm excited about the trip." },
      { word: "worried", meaning: "Thinking something bad may happen.", example: "She is worried about the exam." },
      { word: "disappointed", meaning: "Sad because something was not as good as you hoped.", example: "I was disappointed with the movie." },
      { word: "confident", meaning: "Sure that you can do something.", example: "He feels confident before the interview." },
      { word: "in my opinion", meaning: "A way to start saying what you think.", example: "In my opinion, the city is too crowded." },
      { word: "agree", meaning: "To have the same opinion.", example: "I agree with you." },
      { word: "prefer", meaning: "To like one thing more than another.", example: "I prefer tea to coffee." },
      { word: "embarrassed", meaning: "Feeling silly in front of other people.", example: "I was embarrassed when I fell." },
    ],
  },
  {
    id: "phrasal",
    title: "Common phrasal verbs",
    level: "B1",
    summary: "Short verb phrases that native speakers use all the time.",
    words: [
      { word: "look after", meaning: "To take care of someone or something.", example: "Can you look after my cat?" },
      { word: "find out", meaning: "To learn a fact you did not know.", example: "I found out the shop was closed." },
      { word: "give up", meaning: "To stop trying.", example: "Don't give up, you are close." },
      { word: "set up", meaning: "To start or prepare something.", example: "We set up a new office." },
      { word: "run out of", meaning: "To have none left.", example: "We ran out of milk." },
      { word: "put off", meaning: "To move something to a later time.", example: "They put off the meeting until Monday." },
      { word: "come up with", meaning: "To think of an idea.", example: "She came up with a great plan." },
      { word: "get along with", meaning: "To have a friendly relationship.", example: "I get along with my coworkers." },
    ],
  },
  {
    id: "meetings",
    title: "Meetings and discussions",
    level: "B2",
    summary: "Take part in meetings: suggest, agree, disagree politely.",
    words: [
      { word: "agenda", meaning: "The list of topics for a meeting.", example: "What's on the agenda today?" },
      { word: "suggest", meaning: "To offer an idea for others to think about.", example: "I suggest we start with the budget." },
      { word: "point out", meaning: "To bring attention to a fact.", example: "She pointed out a mistake in the report." },
      { word: "follow up", meaning: "To continue or check on something later.", example: "I'll follow up with an email." },
      { word: "priority", meaning: "The most important thing to deal with first.", example: "Safety is our top priority." },
      { word: "outcome", meaning: "The result of something.", example: "We are happy with the outcome." },
      { word: "clarify", meaning: "To make something easier to understand.", example: "Could you clarify the last point?" },
      { word: "on the same page", meaning: "Agreeing and understanding the same thing.", example: "Let's make sure we're on the same page." },
    ],
  },
  {
    id: "linking",
    title: "Linking words",
    level: "B2",
    summary: "Join ideas so you sound clear and fluent.",
    words: [
      { word: "however", meaning: "But; used to show a contrast.", example: "It was cheap. However, it broke quickly." },
      { word: "although", meaning: "Even though.", example: "Although it rained, we went out." },
      { word: "therefore", meaning: "For that reason.", example: "He was sick. Therefore, he stayed home." },
      { word: "instead", meaning: "In place of something else.", example: "We stayed in instead of going out." },
      { word: "as long as", meaning: "Only if.", example: "You can go, as long as you call me." },
      { word: "in addition", meaning: "Also; added to that.", example: "In addition, the hotel has a pool." },
      { word: "on the other hand", meaning: "Used to give the opposite side.", example: "It's fast. On the other hand, it's expensive." },
      { word: "unless", meaning: "Except if.", example: "We'll walk, unless it rains." },
    ],
  },
  {
    id: "precise",
    title: "Precise words",
    level: "C1",
    summary: "Sound more natural and exact than with basic words.",
    words: [
      { word: "reluctant", meaning: "Not wanting to do something.", example: "He was reluctant to change his plans." },
      { word: "overwhelmed", meaning: "Having too much to deal with.", example: "I felt overwhelmed by all the emails." },
      { word: "thorough", meaning: "Careful and complete.", example: "She did a thorough check of the data." },
      { word: "feasible", meaning: "Possible and practical to do.", example: "Is this plan feasible in two weeks?" },
      { word: "acknowledge", meaning: "To accept that something is true.", example: "He acknowledged his mistake." },
      { word: "nuance", meaning: "A small difference in meaning or feeling.", example: "Translation can lose the nuance." },
      { word: "straightforward", meaning: "Easy to understand or do.", example: "The instructions are straightforward." },
      { word: "drawback", meaning: "A disadvantage or problem.", example: "The main drawback is the price." },
    ],
  },
];

export function findWordSet(id: string): WordSet | undefined {
  return WORD_SETS.find((set) => set.id === id);
}
