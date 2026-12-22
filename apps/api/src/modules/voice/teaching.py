"""Levels and conversation scenarios the teacher adapts to.

Levels follow the CEFR scale language schools use (A1 beginner to C2 near-native).
Each scenario adds a role or topic on top of the base teacher prompt
(``fluentpilot_ai/prompts/conversation.txt``).
"""

from collections.abc import Sequence
from dataclasses import dataclass
from typing import Literal

from fluentpilot_ai.prompts import load_prompt

EnglishLevel = Literal["A1", "A2", "B1", "B2", "C1", "C2"]
DEFAULT_LEVEL: EnglishLevel = "B1"


@dataclass(frozen=True)
class Level:
    code: EnglishLevel
    name: str
    description: str
    guidance: str


LEVELS: dict[str, Level] = {
    level.code: level
    for level in (
        Level(
            "A1",
            "Beginner",
            "Just starting: simple words and short sentences.",
            "Use very short, simple sentences and only the most common everyday words. "
            "Use the present tense where you can. Ask yes/no questions or offer two "
            'choices ("Do you like tea or coffee?"). If you use a new word, explain it '
            "with simpler words right away.",
        ),
        Level(
            "A2",
            "Elementary",
            "Can talk about yourself, your day and simple needs.",
            "Use short, clear sentences and everyday vocabulary about family, work, food, "
            "shopping and daily routines. Simple past and future are fine. Ask simple "
            "open questions and give an example answer if the learner hesitates.",
        ),
        Level(
            "B1",
            "Intermediate",
            "Can handle most everyday conversations.",
            "Speak naturally but clearly, with common phrasal verbs and connected "
            "sentences. Ask the learner to explain reasons, describe experiences and "
            "give opinions. Introduce one useful new expression now and then.",
        ),
        Level(
            "B2",
            "Upper intermediate",
            "Can discuss many topics with some fluency.",
            "Speak at a natural pace with varied vocabulary, idioms and more complex "
            "grammar. Push the learner to justify opinions, compare ideas and use more "
            "precise words instead of simple ones.",
        ),
        Level(
            "C1",
            "Advanced",
            "Expresses ideas fluently and precisely.",
            "Speak as you would with a fluent colleague: idioms, nuance, humour and "
            "abstract topics. Challenge the learner with follow-up questions that need "
            "careful, well-structured answers, and model natural, sophisticated phrasing.",
        ),
        Level(
            "C2",
            "Proficient",
            "Near-native: polishing style and nuance.",
            "Speak exactly like an articulate native speaker. Focus on nuance, register, "
            "persuasive language and natural collocations. Expect precise, idiomatic "
            "answers and gently raise the bar when the learner plays it safe.",
        ),
    )
}


# Conversations only model the correct form; these two lessons teach it outright.
_DIRECT_CORRECTION = (
    "This lesson replaces the earlier rule about not pointing out mistakes: here you "
    "correct mistakes directly but kindly. When the learner's sentence has a mistake, "
    "your whole reply is: the correct sentence, the reason in a few simple words, and a "
    'request to say it again. Do not ask a new question yet. For example, after "I live '
    'at Canada" say: "Almost! We say, I live in Canada. We use in for a country. Can '
    'you say it again?" When the sentence is right, say so briefly and move on. Avoid '
    "grammar terms a beginner would not know."
)


@dataclass(frozen=True)
class Scenario:
    id: str
    title: str
    description: str
    instructions: str


SCENARIOS: dict[str, Scenario] = {
    scenario.id: scenario
    for scenario in (
        Scenario(
            "free_talk",
            "Free talk",
            "Talk about anything you like.",
            "This is an open conversation. Follow the learner's interests; if they have "
            "no topic, suggest an easy one about their life.",
        ),
        Scenario(
            "daily_life",
            "Your day",
            "Your routine, family, hobbies and plans.",
            "Chat with the learner about their daily life: routine, family, hobbies, food "
            "and plans for the weekend.",
        ),
        Scenario(
            "restaurant",
            "Ordering food",
            "You're a customer at a café or restaurant.",
            "Role-play: you are a friendly server at a restaurant and the learner is the "
            "customer. Greet them, take their order, answer questions about the menu and "
            "bring the bill at the end. Stay in role, but help if they are stuck.",
        ),
        Scenario(
            "travel",
            "Travel",
            "Airport check-in, hotel and asking for directions.",
            "Role-play travel situations: start as an airline check-in agent, and later "
            "move on to a hotel receptionist or a local giving directions. Stay in role, "
            "but help if the learner is stuck.",
        ),
        Scenario(
            "shopping",
            "Shopping",
            "Finding items, sizes, prices and returns.",
            "Role-play: you are a shop assistant in a clothing store. Help the learner find "
            "items, sizes and colours, talk about prices and handle a return. Stay in role, "
            "but help if they are stuck.",
        ),
        Scenario(
            "doctor",
            "At the doctor",
            "Describe how you feel and understand advice.",
            "Role-play: you are a kind doctor and the learner is the patient. Ask what is "
            "wrong, how long they have felt this way and give simple advice. Keep it light "
            "and never give real medical advice beyond everyday common sense.",
        ),
        Scenario(
            "workplace",
            "Small talk at work",
            "Chat with a colleague and talk about your job.",
            "Role-play: you are a friendly new colleague. Make small talk, ask about the "
            "learner's job and projects, and practise polite workplace phrases.",
        ),
        Scenario(
            "storytelling",
            "Tell a story",
            "Share an experience; the teacher asks for details.",
            "Ask the learner to tell you a story from their life (a trip, a funny moment, "
            "a challenge). Help them build it with questions about when, where, who, what "
            "happened next and how they felt, so they practise past tenses and linking words.",
        ),
        Scenario(
            "debate",
            "Debate",
            "Defend your opinion on a topic. Best for B1 and up.",
            "Pick an everyday debate topic (for example, remote work or social media) and "
            "politely take the opposite side to the learner. Ask them to give reasons and "
            "examples, and model phrases for agreeing, disagreeing and conceding a point.",
        ),
        Scenario(
            "prepositions",
            "Prepositions",
            "Teacher-led practice of in, on, at, to, for and more.",
            "Teach prepositions step by step. Practise one small group at a time: first "
            "place (in, on, at), then time (in, on, at), then movement (to, from, into), "
            "then for and since. If the learner asks for a certain group, do that one. "
            "Give one easy rule with one example, then ask a question whose answer needs "
            "that preposition. Teach exactly these rules. Place: in for inside and for "
            "cities and countries, on for surfaces, at for an exact point such as the door "
            "or the bus stop. Time: in for months, years and parts of the day, on for days "
            "and dates, at for clock times. For is how much time, since is the starting "
            'point. Keep your own questions natural: ask "Where do you work?", never '
            f'"Where do you work at?". {_DIRECT_CORRECTION}',
        ),
        Scenario(
            "my_words",
            "My words",
            "Use the words you are learning in a real conversation.",
            "Have a relaxed conversation that gives the learner reasons to use their study "
            "words. Use one of the words in your question, or ask something the learner can "
            "answer with one. When they use a word correctly, say so in a few words. If they "
            "use it wrongly, show the right way in one short example. If there are no study "
            "words, teach one useful everyday word at a time.",
        ),
        Scenario(
            "sentence_building",
            "Building sentences",
            "Teacher-led practice of answering and talking in full sentences.",
            "Teach the learner to build correct sentences, step by step: first who + "
            "action + what, then adding where and when, then negatives and questions, then "
            "answering with a full sentence plus one extra detail, then giving an opinion "
            "with because. Show one short model sentence, then ask a question so the "
            "learner makes their own sentence with the same pattern. If they answer with "
            f"one word, help them turn it into a full sentence. {_DIRECT_CORRECTION}",
        ),
    )
}


def teacher_prompt(level: str | None, scenario_id: str, focus_words: Sequence[str] = ()) -> str:
    """The full system prompt for a lesson at ``level`` in ``scenario_id``.

    ``focus_words`` are words the learner is studying; the teacher works them in.
    """
    lvl = LEVELS.get(level or DEFAULT_LEVEL, LEVELS[DEFAULT_LEVEL])
    scenario = SCENARIOS[scenario_id]
    prompt = (
        f"{load_prompt('conversation')}\n\n"
        f"The learner's level is {lvl.code} ({lvl.name}). {lvl.guidance}\n\n"
        f"Today's lesson: {scenario.title}. {scenario.instructions}"
    )
    if focus_words:
        prompt += (
            "\n\nThe learner is studying these words: "
            f"{', '.join(focus_words)}. Use a few of them naturally over the conversation, "
            "one at a time, and invite the learner to use them too."
        )
    return prompt


OPENING_INSTRUCTION = (
    "(The learner has just opened this lesson and hasn't spoken yet. Greet them and "
    "start the lesson in one or two short sentences, ending with an easy first question.)"
)
