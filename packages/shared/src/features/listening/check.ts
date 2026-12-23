/**
 * Checking a dictation: line up what the learner typed with the sentence,
 * word by word, so each word shows as right, wrong ("you wrote ...") or missed.
 * Capitals and punctuation don't count; "I am" and "I'm", or "7" and "seven",
 * count as the same.
 */

export interface DictationWord {
  /** The word as written in the sentence. */
  word: string;
  ok: boolean;
  /** What the learner wrote in its place, if anything. */
  typed?: string;
}

export interface DictationResult {
  words: DictationWord[];
  /** Words typed that aren't in the sentence. */
  extra: string[];
  /** Share of the sentence's words typed correctly, 0 to 100. */
  score: number;
}

const CONTRACTIONS: [RegExp, string][] = [
  [/\bi am\b/g, "i'm"],
  [/\byou are\b/g, "you're"],
  [/\bwe are\b/g, "we're"],
  [/\bthey are\b/g, "they're"],
  [/\b(he|she|it|that|there|what) is\b/g, "$1's"],
  [/\b(i|you|we|they) have\b(?= (been|got|had|done|seen|made|already|never|just|finished|started))/g, "$1've"],
  [/\b(i|you|he|she|we|they) will\b/g, "$1'll"],
  [/\b(i|you|he|she|we|they) would\b/g, "$1'd"],
  [/\bdo not\b/g, "don't"],
  [/\bdoes not\b/g, "doesn't"],
  [/\bdid not\b/g, "didn't"],
  [/\bis not\b/g, "isn't"],
  [/\bare not\b/g, "aren't"],
  [/\bwas not\b/g, "wasn't"],
  [/\bwere not\b/g, "weren't"],
  [/\bhave not\b/g, "haven't"],
  [/\bhas not\b/g, "hasn't"],
  [/\bwill not\b/g, "won't"],
  [/\bcan ?not\b/g, "can't"],
  [/\bcould not\b/g, "couldn't"],
  [/\bwould not\b/g, "wouldn't"],
  [/\bshould not\b/g, "shouldn't"],
  [/\blet us\b/g, "let's"],
];

const NUMBERS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

/** Lower case, plain apostrophes, contractions joined, number words as digits. */
function normalise(text: string): string {
  let s = text.toLowerCase().replace(/[‘’`]/g, "'");
  for (const [pattern, replacement] of CONTRACTIONS) s = s.replace(pattern, replacement);
  return s;
}

function tokens(text: string): string[] {
  return text.split(/\s+/).filter((token) => token.replace(/[^\p{L}\p{N}']/gu, "") !== "");
}

function key(token: string): string {
  const bare = token.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "").replace(/^'+|'+$/g, "");
  const n = NUMBERS.indexOf(bare);
  return n === -1 ? bare : String(n);
}

export function checkDictation(sentence: string, typed: string): DictationResult {
  // Display words come from the sentence as written; matching uses the normalised form.
  const shown = tokens(normalise(sentence)).length === tokens(sentence).length ? tokens(sentence) : tokens(normalise(sentence));
  const target = tokens(normalise(sentence)).map(key);
  const heard = tokens(normalise(typed));
  const got = heard.map(key);

  // Longest common subsequence, then walk it to pair words up.
  const n = target.length;
  const m = got.length;
  const lcs = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = target[i] === got[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  const words: DictationWord[] = [];
  const extra: string[] = [];
  let i = 0;
  let j = 0;
  let missed: number[] = [];
  let typedRun: string[] = [];
  const flush = () => {
    // Pair a run of missed words with what was typed in the same place.
    missed.forEach((index, k) => {
      words[index].typed = typedRun[k];
    });
    extra.push(...typedRun.slice(missed.length));
    missed = [];
    typedRun = [];
  };
  while (i < n || j < m) {
    if (i < n && j < m && target[i] === got[j]) {
      flush();
      words.push({ word: shown[i], ok: true });
      i++;
      j++;
    } else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) {
      typedRun.push(heard[j]);
      j++;
    } else {
      missed.push(words.length);
      words.push({ word: shown[i], ok: false });
      i++;
    }
  }
  flush();

  const right = words.filter((w) => w.ok).length;
  return { words, extra, score: n ? Math.round((right / n) * 100) : 0 };
}
