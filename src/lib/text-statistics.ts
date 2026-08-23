const WORD_PATTERN = /[\p{L}\p{M}\p{N}]+(?:['’_-][\p{L}\p{M}\p{N}]+)*/gu;
const WORDS_PER_MINUTE = 200;

export interface TextStatistics {
  characterCount: number;
  estimatedReadingMinutes: number;
  wordCount: number;
}

export function getTextStatistics(text: string): TextStatistics {
  const words = text.match(WORD_PATTERN) ?? [];
  const wordCount = words.length;

  return {
    characterCount: Array.from(text).length,
    estimatedReadingMinutes:
      wordCount === 0
        ? 0
        : Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE)),
    wordCount,
  };
}
