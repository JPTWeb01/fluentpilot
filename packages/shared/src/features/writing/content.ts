/**
 * Writing tasks from A1 to C2. Each has ideas to help the learner start and
 * a few useful phrases to try, so even beginners know what to write.
 */

import type { EnglishLevel } from "../auth/types";

export interface WritingTask {
  id: string;
  level: EnglishLevel;
  title: string;
  /** What to write, as the teacher would say it. */
  task: string;
  ideas: string[];
  phrases: string[];
  /** Suggested length in words. */
  words: [number, number];
}

export const WRITING_TASKS: WritingTask[] = [
  {
    id: "about-me",
    level: "A1",
    title: "About me",
    task: "Write about yourself: your name, where you live, your family and what you like.",
    ideas: ["Your name and age", "Your city or town", "Your family", "Something you like doing"],
    phrases: ["My name is…", "I live in…", "I have…", "I like… because…"],
    words: [30, 60],
  },
  {
    id: "my-day",
    level: "A1",
    title: "My day",
    task: "Write about a normal day for you, from morning to evening.",
    ideas: ["When you get up", "What you eat", "Work or school", "What you do in the evening"],
    phrases: ["I get up at…", "Then I…", "After that…", "In the evening, I…"],
    words: [30, 60],
  },
  {
    id: "my-room",
    level: "A1",
    title: "My favourite place",
    task: "Write about your favourite room or place. What is there, and why do you like it?",
    ideas: ["Where it is", "What you can see there", "What you do there", "Why you like it"],
    phrases: ["There is…", "There are…", "It is next to…", "I like it because…"],
    words: [30, 60],
  },
  {
    id: "last-weekend",
    level: "A2",
    title: "Last weekend",
    task: "Write about what you did last weekend. Where did you go, who were you with, and how was it?",
    ideas: ["Saturday and Sunday", "Places you went", "People you met", "How you felt"],
    phrases: ["On Saturday, I…", "We went to…", "It was really…", "In the end,…"],
    words: [50, 90],
  },
  {
    id: "email-friend",
    level: "A2",
    title: "An email to a friend",
    task: "Write an email to a friend inviting them to your birthday party. Say when, where and what you will do.",
    ideas: ["Greeting", "Date, time and place", "What you will do", "Ask them to reply"],
    phrases: ["Hi …,", "I'm having a party on…", "We're going to…", "Can you come? Let me know!"],
    words: [50, 90],
  },
  {
    id: "best-trip",
    level: "A2",
    title: "A trip I remember",
    task: "Write about a trip you remember well. Where did you go and what happened?",
    ideas: ["Where and when", "How you travelled", "The best moment", "Something that went wrong"],
    phrases: ["A few years ago,…", "First,… then…", "The best part was…", "I'll never forget…"],
    words: [50, 90],
  },
  {
    id: "complaint",
    level: "B1",
    title: "A complaint email",
    task: "You bought something online and it arrived broken. Write an email to the shop explaining the problem and what you want them to do.",
    ideas: ["What you bought and when", "What is wrong", "How you feel", "What you want: refund or new item"],
    phrases: ["I am writing to complain about…", "Unfortunately,…", "I would like…", "I look forward to hearing from you."],
    words: [80, 130],
  },
  {
    id: "phone-opinion",
    level: "B1",
    title: "Phones at school",
    task: "Should children be allowed to use phones at school? Give your opinion with reasons.",
    ideas: ["Your opinion", "Two reasons", "One example", "A short conclusion"],
    phrases: ["In my opinion,…", "Firstly,… Secondly,…", "For example,…", "To sum up,…"],
    words: [80, 130],
  },
  {
    id: "job-story",
    level: "B1",
    title: "A challenge at work",
    task: "Describe a problem you had at work or school, how you solved it, and what you learned.",
    ideas: ["The situation", "The problem", "What you did", "What you learned"],
    phrases: ["At the time,…", "The problem was that…", "So I decided to…", "Since then, I've…"],
    words: [80, 130],
  },
  {
    id: "remote-work",
    level: "B2",
    title: "Working from home",
    task: "Write a short essay on the advantages and disadvantages of working from home, and give your own view.",
    ideas: ["Two advantages", "Two disadvantages", "Who it suits best", "Your balanced view"],
    phrases: ["One major advantage is…", "On the other hand,…", "While it is true that…,", "Overall, I believe…"],
    words: [120, 180],
  },
  {
    id: "review",
    level: "B2",
    title: "A review",
    task: "Write a review of a film, book, restaurant or app you know well. Would you recommend it?",
    ideas: ["What it is", "What works well", "What could be better", "Who would enjoy it"],
    phrases: ["What struck me most was…", "Having said that,…", "It's well worth…", "I'd recommend it to anyone who…"],
    words: [120, 180],
  },
  {
    id: "report-email",
    level: "B2",
    title: "A project update",
    task: "Write an email to your manager updating them on a project: what's done, a problem, and your plan.",
    ideas: ["Progress so far", "One problem and its cause", "Your plan to fix it", "What you need from them"],
    phrases: ["I wanted to give you a quick update on…", "We've run into…", "To address this, I plan to…", "Could you let me know if…"],
    words: [120, 180],
  },
  {
    id: "technology",
    level: "C1",
    title: "Technology and attention",
    task: "Discuss whether modern technology is making it harder for people to concentrate. Support your argument with examples.",
    ideas: ["Define the problem", "Evidence or examples", "A counter-argument", "A nuanced conclusion"],
    phrases: ["There is growing concern that…", "Admittedly,…", "This is not to say that…", "On balance,…"],
    words: [150, 250],
  },
  {
    id: "proposal",
    level: "C1",
    title: "A proposal",
    task: "Write a proposal to your company or school suggesting one change that would improve people's wellbeing.",
    ideas: ["The current situation", "Your proposal", "Expected benefits", "Possible objections and answers"],
    phrases: ["The aim of this proposal is to…", "It is recommended that…", "This would not only… but also…", "While some may argue…"],
    words: [150, 250],
  },
  {
    id: "turning-point",
    level: "C1",
    title: "A turning point",
    task: "Describe a decision or event that changed the direction of your life, and reflect on its effects.",
    ideas: ["Set the scene", "The decision or event", "Immediate effects", "Long-term reflection"],
    phrases: ["Looking back,…", "Little did I know that…", "In hindsight,…", "It taught me that…"],
    words: [150, 250],
  },
  {
    id: "ai-jobs",
    level: "C2",
    title: "AI and the future of work",
    task: "Critically evaluate the claim that artificial intelligence will create more jobs than it destroys.",
    ideas: ["Frame the debate", "Evidence on both sides", "Which workers gain or lose", "A reasoned position"],
    phrases: ["It is often asserted that…", "Such optimism, however, overlooks…", "Crucially,…", "Ultimately, the question is not whether… but…"],
    words: [200, 300],
  },
  {
    id: "language-identity",
    level: "C2",
    title: "Language and identity",
    task: "To what extent does the language we speak shape who we are? Write a reflective essay.",
    ideas: ["Your own experience", "How language affects thinking or culture", "Limits of the idea", "Your conclusion"],
    phrases: ["It could be argued that…", "Far from…,", "Insofar as…,", "Taken together, these points suggest…"],
    words: [200, 300],
  },
  {
    id: "persuasive-letter",
    level: "C2",
    title: "A persuasive letter",
    task: "Write a letter to a local newspaper persuading readers to support or oppose a change in your town.",
    ideas: ["The change and why it matters", "Your strongest arguments", "Answer the other side", "A call to action"],
    phrases: ["I write to urge readers to…", "Make no mistake:…", "Those who object may claim…, yet…", "I would therefore ask…"],
    words: [200, 300],
  },
];

export function findWritingTask(id: string): WritingTask | undefined {
  return WRITING_TASKS.find((task) => task.id === id);
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}
