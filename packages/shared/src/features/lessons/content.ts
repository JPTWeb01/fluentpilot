/**
 * Written lessons for beginners. The content is fixed (not AI-generated) so the
 * rules are always right and reading a lesson uses no AI quota.
 */

export interface LessonExample {
  text: string;
  note?: string;
}

export interface LessonMistake {
  wrong: string;
  right: string;
  why: string;
}

export type LessonQuestion =
  | { kind: "choice"; prompt: string; options: string[]; answer: string; why: string }
  /** `words` are in the correct order; the page shuffles them. */
  | { kind: "order"; prompt: string; words: string[]; why: string };

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  rules: string[];
  trick: string;
  examples: LessonExample[];
  mistakes: LessonMistake[];
  quiz: LessonQuestion[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  /** Practice scenario where the teacher drills this course out loud. */
  scenario: string;
  lessons: Lesson[];
}

const PREPOSITIONS: Course = {
  id: "prepositions",
  title: "Prepositions",
  description: "Small words like in, on, at and to. They show where, when and how.",
  scenario: "prepositions",
  lessons: [
    {
      id: "place-in-on-at",
      title: "Where? in, on, at",
      summary: "Say where someone or something is.",
      rules: [
        "in = inside something: a room, a box, a city, a country.",
        "on = touching the top or side of something: a table, a wall, the floor.",
        "at = at a point or a place where you do something: the door, the bus stop, work.",
      ],
      trick: "Think of size. Big area: in. Surface: on. Exact point: at.",
      examples: [
        { text: "I live in Canada.", note: "inside a country" },
        { text: "The keys are on the table.", note: "touching the top" },
        { text: "She is waiting at the bus stop.", note: "an exact point" },
        { text: "The picture is on the wall.", note: "touching the side" },
      ],
      mistakes: [
        { wrong: "I live at Canada.", right: "I live in Canada.", why: "A country is a big area, so use in." },
        { wrong: "The book is in the table.", right: "The book is on the table.", why: "The book touches the top. It is not inside." },
      ],
      quiz: [
        { kind: "choice", prompt: "The milk is ___ the fridge.", options: ["in", "on", "at"], answer: "in", why: "The milk is inside the fridge." },
        { kind: "choice", prompt: "Your phone is ___ the floor.", options: ["in", "on", "at"], answer: "on", why: "The phone touches the top of the floor." },
        { kind: "choice", prompt: "Someone is ___ the door.", options: ["in", "on", "at"], answer: "at", why: "The door is an exact point." },
        { kind: "order", prompt: "Say where the cat is.", words: ["The", "cat", "is", "on", "the", "bed."], why: "Who, then is, then where." },
      ],
    },
    {
      id: "time-in-on-at",
      title: "When? in, on, at",
      summary: "Say when something happens.",
      rules: [
        "in = long times: months, years, seasons, and the morning, afternoon or evening.",
        "on = days and dates: Monday, July 4th, my birthday.",
        "at = clock times, and also at night.",
      ],
      trick: "It is the same idea as place. Big time: in. One day: on. Exact time: at.",
      examples: [
        { text: "My birthday is in June.", note: "a month" },
        { text: "We have a meeting on Monday.", note: "a day" },
        { text: "I wake up at seven o'clock.", note: "a clock time" },
        { text: "I drink coffee in the morning.", note: "a part of the day" },
      ],
      mistakes: [
        { wrong: "See you in Monday.", right: "See you on Monday.", why: "Use on for days." },
        { wrong: "I will call you at tomorrow.", right: "I will call you tomorrow.", why: "Use no preposition before today, tomorrow, yesterday, next or last." },
      ],
      quiz: [
        { kind: "choice", prompt: "The class starts ___ 9:00.", options: ["in", "on", "at"], answer: "at", why: "9:00 is an exact time." },
        { kind: "choice", prompt: "I was born ___ 1995.", options: ["in", "on", "at"], answer: "in", why: "A year is a long time." },
        { kind: "choice", prompt: "We eat together ___ Sunday.", options: ["in", "on", "at"], answer: "on", why: "Sunday is a day." },
        { kind: "order", prompt: "Say when you work.", words: ["I", "start", "work", "at", "eight", "o'clock."], why: "Who, action, then the time." },
      ],
    },
    {
      id: "movement",
      title: "Going places: to, from, into, out of",
      summary: "Talk about moving from one place to another.",
      rules: [
        "to = the place you are going.",
        "from = the place where you started.",
        "into = moving inside. out of = moving outside.",
      ],
      trick: "Draw an arrow in your mind. The arrow starts at from and points to to.",
      examples: [
        { text: "I go to work by bus.", note: "where you are going" },
        { text: "She comes from Brazil.", note: "where she started" },
        { text: "He walked into the room.", note: "outside, then inside" },
        { text: "Take the cake out of the oven.", note: "inside, then outside" },
      ],
      mistakes: [
        { wrong: "I go to home.", right: "I go home.", why: "Use no to before home, here or there." },
        { wrong: "I am going in the store to buy milk.", right: "I am going to the store to buy milk.", why: "Use to for the place you are going." },
      ],
      quiz: [
        { kind: "choice", prompt: "We are flying ___ Japan next week.", options: ["to", "at", "on"], answer: "to", why: "Japan is where you are going." },
        { kind: "choice", prompt: "I got a letter ___ my sister.", options: ["from", "into", "at"], answer: "from", why: "The letter started with your sister." },
        { kind: "choice", prompt: "After work, I go ___.", options: ["home", "to home", "at home"], answer: "home", why: "We say go home, with no to." },
        { kind: "order", prompt: "Say where she walks.", words: ["She", "walks", "to", "school."], why: "Who, action, to, then the place." },
      ],
    },
    {
      id: "position",
      title: "Position: under, next to, between, behind",
      summary: "Describe exactly where things are.",
      rules: [
        "under = below something. above = higher than something.",
        "next to = beside something. between = in the middle of two things.",
        "in front of = before something. behind = at the back of something.",
      ],
      trick: "Practise with your phone. Put it under a book, next to a cup, between two cups, and say each one.",
      examples: [
        { text: "The dog is under the table.", note: "below it" },
        { text: "The bank is next to the school.", note: "beside it" },
        { text: "I sit between Anna and Ben.", note: "in the middle of two" },
        { text: "The car is behind the house.", note: "at the back of it" },
      ],
      mistakes: [
        { wrong: "The bank is next the school.", right: "The bank is next to the school.", why: "Next needs to when you say where something is." },
        { wrong: "He is in front the house.", right: "He is in front of the house.", why: "In front needs of." },
      ],
      quiz: [
        { kind: "choice", prompt: "B is ___ A and C.", options: ["between", "behind", "under"], answer: "between", why: "B is in the middle of two things." },
        { kind: "choice", prompt: "Your shoes are on the floor, below the bed. They are ___ the bed.", options: ["under", "above", "between"], answer: "under", why: "Below means under." },
        { kind: "choice", prompt: "The bus stop is in front ___ the bank.", options: ["of", "to", "at"], answer: "of", why: "We always say in front of." },
        { kind: "order", prompt: "Say where the shop is.", words: ["The", "shop", "is", "next", "to", "the", "bank."], why: "Next to stays together, before the place." },
      ],
    },
    {
      id: "how-long",
      title: "How long? for, since, until, by",
      summary: "Talk about how long something takes or when it ends.",
      rules: [
        "for = how much time: for two hours, for five years.",
        "since = the starting point: since Monday, since 2020.",
        "until = it continues and then stops. by = not later than.",
      ],
      trick: "Can you count it? Two days, three weeks: use for. Is it a starting point? Use since.",
      examples: [
        { text: "I have lived here for three years.", note: "how much time" },
        { text: "I have lived here since 2020.", note: "the starting point" },
        { text: "The shop is open until nine.", note: "it stops at nine" },
        { text: "Please finish it by Friday.", note: "Friday or earlier" },
      ],
      mistakes: [
        { wrong: "I have worked here since two years.", right: "I have worked here for two years.", why: "Two years is how much time, so use for." },
        { wrong: "Send me the file until Friday.", right: "Send me the file by Friday.", why: "Sending happens once, before a limit, so use by." },
      ],
      quiz: [
        { kind: "choice", prompt: "I have known her ___ ten years.", options: ["for", "since", "by"], answer: "for", why: "You can count ten years." },
        { kind: "choice", prompt: "He has been sick ___ Monday.", options: ["for", "since", "by"], answer: "since", why: "Monday is the starting point." },
        { kind: "choice", prompt: "Yesterday I slept ___ noon. Then I got up.", options: ["until", "by", "since"], answer: "until", why: "Sleeping continued and stopped at noon." },
        { kind: "order", prompt: "Say how long you waited.", words: ["I", "waited", "for", "two", "hours."], why: "Who, action, then for and the time." },
      ],
    },
    {
      id: "word-pairs",
      title: "Words that go together: listen to, wait for",
      summary: "Some words always use the same preposition.",
      rules: [
        "Learn these as one piece: listen to, wait for, look at, talk about, depend on.",
        "Also: good at, interested in, afraid of.",
        "Some actions need no preposition: call me, discuss it, marry her.",
      ],
      trick: "Do not learn listen alone. Learn listen to music. Learn the whole piece.",
      examples: [
        { text: "I listen to music every day.", note: "listen + to" },
        { text: "Please wait for me.", note: "wait + for" },
        { text: "She is good at cooking.", note: "good + at" },
        { text: "Let's discuss the plan.", note: "no preposition" },
      ],
      mistakes: [
        { wrong: "I listen music.", right: "I listen to music.", why: "Listen needs to before the thing you hear." },
        { wrong: "We discussed about the plan.", right: "We discussed the plan.", why: "Discuss already means talk about." },
      ],
      quiz: [
        { kind: "choice", prompt: "I am waiting ___ the bus.", options: ["for", "to", "at"], answer: "for", why: "We say wait for." },
        { kind: "choice", prompt: "He is interested ___ history.", options: ["in", "on", "at"], answer: "in", why: "We say interested in." },
        { kind: "choice", prompt: "It depends ___ the weather.", options: ["on", "of", "in"], answer: "on", why: "We say depend on." },
        { kind: "order", prompt: "Ask someone to look.", words: ["Please", "look", "at", "this", "picture."], why: "Look at stays together." },
      ],
    },
  ],
};

const SENTENCES: Course = {
  id: "sentences",
  title: "Building sentences",
  description: "An easy way to build correct sentences when you answer and when you talk.",
  scenario: "sentence_building",
  lessons: [
    {
      id: "basic-sentence",
      title: "Your first sentence: who + action + what",
      summary: "The one pattern behind most English sentences.",
      rules: [
        "Start with who: I, you, she, my brother.",
        "Then the action: eat, like, work.",
        "Then what. After that you can add where, and then when.",
      ],
      trick: "Ask yourself in order: Who? Does what? Where? When? Then say the answers in that order.",
      examples: [
        { text: "I eat rice.", note: "who + action + what" },
        { text: "I eat rice at home.", note: "+ where" },
        { text: "I eat rice at home every day.", note: "+ when" },
        { text: "My brother plays football.", note: "he, she or it: add s to the action" },
      ],
      mistakes: [
        { wrong: "I every day rice eat.", right: "I eat rice every day.", why: "The action comes right after who." },
        { wrong: "She like coffee.", right: "She likes coffee.", why: "With he, she or it, add s." },
      ],
      quiz: [
        { kind: "order", prompt: "Build the sentence.", words: ["I", "drink", "coffee", "every", "morning."], why: "Who, action, what, when." },
        { kind: "choice", prompt: "My mother ___ in a bank.", options: ["works", "work", "working"], answer: "works", why: "My mother is she, so add s." },
        { kind: "order", prompt: "Build the sentence.", words: ["They", "play", "football", "in", "the", "park."], why: "Who, action, what, where." },
        { kind: "choice", prompt: "Which sentence is correct?", options: ["I like very much music.", "I like music very much.", "Music I like very much it."], answer: "I like music very much.", why: "Keep the action and the what together." },
      ],
    },
    {
      id: "be-sentences",
      title: "Describing: am, is, are",
      summary: "Say who you are, how you feel and what things are like.",
      rules: [
        "I am. He, she, it is. You, we, they are.",
        "Use it for names, jobs, feelings, age and places.",
        "Every sentence needs an action word or am, is, are. Do not leave it out.",
      ],
      trick: "When you speak, use the short forms: I'm, you're, he's, she's, it's, we're, they're.",
      examples: [
        { text: "I'm a nurse.", note: "a job: use a or an" },
        { text: "She's tired today.", note: "a feeling" },
        { text: "They're at work.", note: "a place" },
        { text: "I'm thirty years old.", note: "age uses am, not have" },
      ],
      mistakes: [
        { wrong: "She happy.", right: "She is happy.", why: "The sentence needs is." },
        { wrong: "I have 30 years.", right: "I am 30 years old.", why: "English uses am, is or are for age." },
      ],
      quiz: [
        { kind: "choice", prompt: "We ___ ready.", options: ["am", "is", "are"], answer: "are", why: "We goes with are." },
        { kind: "choice", prompt: "It ___ cold today.", options: ["is", "are", "has"], answer: "is", why: "It goes with is." },
        { kind: "order", prompt: "Say his job.", words: ["He", "is", "a", "teacher."], why: "Who, is, a, then the job." },
        { kind: "choice", prompt: "Which sentence is correct?", options: ["I am agree.", "I agree.", "I agreeing."], answer: "I agree.", why: "Agree is already the action, so do not add am." },
      ],
    },
    {
      id: "no-and-questions",
      title: "Saying no and asking questions",
      summary: "Use do, does and did.",
      rules: [
        "To say no: I don't, she doesn't, we didn't + action.",
        "To ask: Do you, Does she, Did they + action.",
        "Put question words first: Where do you live?",
      ],
      trick: "Does and did already do the work, so the action goes back to its simple form: she likes, but does she like?",
      examples: [
        { text: "I don't eat meat.", note: "no, with I" },
        { text: "She doesn't drive.", note: "no, with she" },
        { text: "Do you like spicy food?", note: "a yes or no question" },
        { text: "Where do you work?", note: "question word first" },
      ],
      mistakes: [
        { wrong: "She doesn't likes tea.", right: "She doesn't like tea.", why: "Doesn't already has the s." },
        { wrong: "Where you live?", right: "Where do you live?", why: "The question needs do." },
      ],
      quiz: [
        { kind: "choice", prompt: "He ___ like fish.", options: ["don't", "doesn't", "isn't"], answer: "doesn't", why: "He goes with doesn't." },
        { kind: "choice", prompt: "Did you ___ the movie?", options: ["watch", "watched", "watches"], answer: "watch", why: "After did, use the simple form." },
        { kind: "order", prompt: "Ask the question.", words: ["What", "time", "do", "you", "wake", "up?"], why: "Question words, do, who, action." },
        { kind: "order", prompt: "Ask the question.", words: ["Does", "she", "speak", "English?"], why: "Does, who, action, what." },
      ],
    },
    {
      id: "answering",
      title: "Answering well: answer + detail + ask back",
      summary: "Keep a conversation going instead of stopping at yes or no.",
      rules: [
        "Step 1, answer: give a clear short answer.",
        "Step 2, detail: add one more thing, such as why, when, where or who.",
        "Step 3, ask back: And you? or What about you?",
      ],
      trick: "Borrow words from the question. Where do you work? Change you to I: I work in a hospital.",
      examples: [
        { text: "Yes, I do. I cook every weekend. What about you?", note: "Do you like cooking?" },
        { text: "I work in a hospital. I'm a nurse. And you?", note: "Where do you work?" },
        { text: "It was great. I went to the beach with my family.", note: "How was your weekend?" },
        { text: "That's a good question. Let me think.", note: "when you need more time" },
      ],
      mistakes: [
        { wrong: "Do you like tea? Yes, I like.", right: "Yes, I do.", why: "Like needs a what. Say Yes, I do, or Yes, I like it." },
        { wrong: "Are you busy? Yes, I do.", right: "Yes, I am.", why: "Match the question. Are you: I am. Do you: I do." },
      ],
      quiz: [
        { kind: "choice", prompt: "Do you have a car?", options: ["Yes, I am.", "Yes, I do.", "Yes, I have it car."], answer: "Yes, I do.", why: "A do question gets a do answer." },
        { kind: "choice", prompt: "Which answer keeps the conversation going best?", options: ["Good.", "It was good. I visited my aunt. How was yours?", "Yes."], answer: "It was good. I visited my aunt. How was yours?", why: "It has an answer, a detail and a question back." },
        { kind: "choice", prompt: "Is she your sister?", options: ["Yes, she is.", "Yes, she does.", "Yes, she."], answer: "Yes, she is.", why: "An is question gets an is answer." },
        { kind: "order", prompt: "Answer: Where do you live?", words: ["I", "live", "near", "the", "station."], why: "Borrow live from the question, then say where." },
      ],
    },
    {
      id: "past-future",
      title: "Yesterday and tomorrow",
      summary: "Talk about what happened and what will happen.",
      rules: [
        "Past: many actions add ed: work, worked. Common ones change: go, went; eat, ate; see, saw.",
        "Plans: am, is or are + going to + action.",
        "Deciding now, or making a promise: will + action.",
      ],
      trick: "Say the time word first to help yourself: Yesterday, I went. Tomorrow, I'm going to go.",
      examples: [
        { text: "Yesterday, I worked late.", note: "add ed" },
        { text: "We went to the beach last week.", note: "go changes to went" },
        { text: "I'm going to visit my parents tomorrow.", note: "a plan" },
        { text: "I'll help you.", note: "deciding now" },
      ],
      mistakes: [
        { wrong: "Yesterday I go to the market.", right: "Yesterday I went to the market.", why: "Yesterday is past, so go becomes went." },
        { wrong: "I will to call you.", right: "I will call you.", why: "Use no to after will." },
      ],
      quiz: [
        { kind: "choice", prompt: "Last night we ___ pizza.", options: ["eat", "ate", "eating"], answer: "ate", why: "Last night is past: eat becomes ate." },
        { kind: "choice", prompt: "She is going ___ a new job next month.", options: ["to start", "start", "started"], answer: "to start", why: "Going to + action." },
        { kind: "choice", prompt: "I didn't ___ him yesterday.", options: ["saw", "see", "seen"], answer: "see", why: "After didn't, use the simple form." },
        { kind: "order", prompt: "Talk about a plan.", words: ["We", "are", "going", "to", "watch", "a", "movie."], why: "Who, are going to, action, what." },
      ],
    },
    {
      id: "opinions",
      title: "Saying what you think",
      summary: "Give an opinion with a reason, and join your ideas.",
      rules: [
        "Step 1, opinion: I think that...",
        "Step 2, reason: because...",
        "Step 3, example: For example, ...",
      ],
      trick: "Four small words join most ideas: and adds, but changes direction, because gives the reason, so gives the result.",
      examples: [
        { text: "I think walking is good because it's free.", note: "opinion + reason" },
        { text: "For example, I walk to work every day.", note: "example" },
        { text: "I like the city, but it's noisy.", note: "but changes direction" },
        { text: "It was raining, so I stayed home.", note: "so gives the result" },
      ],
      mistakes: [
        { wrong: "Because it was late, so I went home.", right: "It was late, so I went home.", why: "Use because or so, not both." },
        { wrong: "In my opinion, I think it's good.", right: "I think it's good.", why: "In my opinion and I think mean the same. Use one." },
      ],
      quiz: [
        { kind: "choice", prompt: "I was tired, ___ I went to bed.", options: ["so", "because", "but"], answer: "so", why: "Going to bed is the result." },
        { kind: "choice", prompt: "I like this phone ___ it's easy to use.", options: ["because", "so", "but"], answer: "because", why: "Easy to use is the reason." },
        { kind: "choice", prompt: "The food is good, ___ it's expensive.", options: ["but", "because", "so"], answer: "but", why: "Expensive changes direction." },
        { kind: "order", prompt: "Give your opinion.", words: ["I", "think", "English", "is", "useful."], why: "I think, then a normal sentence." },
      ],
    },
    {
      id: "polite-requests",
      title: "Asking politely",
      summary: "Ask for things and for help in a friendly way.",
      rules: [
        "Ask for a thing: Can I have...? or I'd like...",
        "Ask for help: Could you + action, please?",
        "Ask permission: Can I + action?",
      ],
      trick: "I want can sound strong. Change it to I'd like and you sound polite at once.",
      examples: [
        { text: "I'd like a coffee, please.", note: "ordering" },
        { text: "Could you help me, please?", note: "asking for help" },
        { text: "Can I sit here?", note: "asking permission" },
        { text: "Sorry, could you say that again more slowly?", note: "when you don't understand" },
      ],
      mistakes: [
        { wrong: "Could you to help me?", right: "Could you help me?", why: "Use no to after could." },
        { wrong: "I like a coffee, please.", right: "I'd like a coffee, please.", why: "I like means you enjoy it. I'd like means you want it now." },
      ],
      quiz: [
        { kind: "choice", prompt: "You are ordering food. What sounds polite?", options: ["Give me soup.", "I'd like the soup, please.", "I like soup."], answer: "I'd like the soup, please.", why: "I'd like, with please, is a polite way to order." },
        { kind: "choice", prompt: "Could you ___ the door, please?", options: ["open", "to open", "opening"], answer: "open", why: "After could, use the simple form." },
        { kind: "choice", prompt: "You didn't hear. What do you say?", options: ["Sorry, could you repeat that?", "What you say?", "Repeat!"], answer: "Sorry, could you repeat that?", why: "It is polite and complete." },
        { kind: "order", prompt: "Ask for water.", words: ["Can", "I", "have", "some", "water?"], why: "Can I have, then the thing." },
      ],
    },
  ],
};

export const COURSES: Course[] = [PREPOSITIONS, SENTENCES];

export function findLesson(id: string): { course: Course; lesson: Lesson; next?: Lesson } | null {
  for (const course of COURSES) {
    const index = course.lessons.findIndex((lesson) => lesson.id === id);
    if (index >= 0) {
      return { course, lesson: course.lessons[index], next: course.lessons[index + 1] };
    }
  }
  return null;
}

/** Word positions in a mixed-up order that never spells the answer already. */
export function shuffleWords(words: string[], random: () => number = Math.random): number[] {
  const order = words.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const inOrder = order.every((position, index) => words[position] === words[index]);
  return inOrder ? order.reverse() : order;
}
