import type {
  AnalysisScoreItem,
  ContentAnalysisMetrics,
  ContentAnalysisResult,
  ContentClarity,
  ContentLengthAssessment,
} from "@/types";

const WORD_PATTERN = /[\p{L}\p{M}\p{N}]+(?:['’_-][\p{L}\p{M}\p{N}]+)*/gu;
const HASHTAG_PATTERN = /(?:^|\s)#[\p{L}\p{M}\p{N}_]+/gu;
const EMOJI_PATTERN = /\p{Extended_Pictographic}/gu;
const LINK_PATTERN = /(?:https?:\/\/|www\.)[^\s]+/iu;
const CALL_TO_ACTION_PATTERN =
  /\b(?:book|buy|click|comment|discover|download|follow|get started|join|learn more|let us know|read more|register|reply|save this|share|shop|sign up|subscribe|tap|tell us|try|visit)\b/iu;

function clampScore(score: number) {
  return Math.max(0, Math.min(100, score));
}

function countMatches(text: string, pattern: RegExp) {
  return text.match(pattern)?.length ?? 0;
}

function getSentenceCount(text: string, wordCount: number) {
  if (wordCount === 0) {
    return 0;
  }

  const sentences = text
    .split(/[.!?]+(?:\s+|$)/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  return Math.max(1, sentences.length);
}

function getLengthAssessment(wordCount: number): ContentLengthAssessment {
  if (wordCount < 20) {
    return "too-short";
  }

  return wordCount > 180 ? "too-long" : "focused";
}

function getClarity(averageSentenceLength: number): ContentClarity {
  if (averageSentenceLength < 4) {
    return "fragmented";
  }

  if (averageSentenceLength <= 14) {
    return "clear";
  }

  return averageSentenceLength <= 22 ? "balanced" : "complex";
}

function getLengthScore(wordCount: number) {
  if (wordCount === 0) return 0;
  if (wordCount < 10) return 4;
  if (wordCount < 20) return 10;
  if (wordCount <= 180) return 20;
  if (wordCount <= 280) return 12;
  return 6;
}

function getClarityScore(clarity: ContentClarity) {
  const scores: Record<ContentClarity, number> = {
    balanced: 18,
    clear: 20,
    complex: 8,
    fragmented: 10,
  };

  return scores[clarity];
}

function getMetrics(text: string): ContentAnalysisMetrics {
  const words = text.match(WORD_PATTERN) ?? [];
  const wordCount = words.length;
  const sentenceCount = getSentenceCount(text, wordCount);
  const averageSentenceLength =
    sentenceCount === 0 ? 0 : Number((wordCount / sentenceCount).toFixed(1));

  return {
    averageSentenceLength,
    clarity: getClarity(averageSentenceLength),
    emojiCount: countMatches(text, EMOJI_PATTERN),
    hasCallToAction: CALL_TO_ACTION_PATTERN.test(text),
    hasLink: LINK_PATTERN.test(text),
    hasQuestion: text.includes("?"),
    hashtagCount: countMatches(text, HASHTAG_PATTERN),
    lengthAssessment: getLengthAssessment(wordCount),
    sentenceCount,
    wordCount,
  };
}

function buildBreakdown(metrics: ContentAnalysisMetrics): AnalysisScoreItem[] {
  const conversationScore =
    (metrics.hasQuestion ? 12 : 0) +
    (metrics.emojiCount === 0 ? 0 : metrics.emojiCount <= 3 ? 8 : 5);
  const discoverabilityScore =
    (metrics.hashtagCount === 0
      ? 0
      : metrics.hashtagCount <= 5
        ? 10
        : metrics.hashtagCount <= 10
          ? 6
          : 2) + (metrics.hasLink ? 10 : 0);

  return [
    {
      explanation:
        metrics.lengthAssessment === "focused"
          ? "The length is focused enough for a general social post."
          : metrics.lengthAssessment === "too-short"
            ? "The post may need more context or value."
            : "The post may ask too much attention from readers.",
      label: "Length & focus",
      maximumScore: 20,
      score: getLengthScore(metrics.wordCount),
    },
    {
      explanation: `Sentence structure is ${metrics.clarity}, averaging ${metrics.averageSentenceLength} words per sentence.`,
      label: "Clarity",
      maximumScore: 20,
      score: metrics.wordCount === 0 ? 0 : getClarityScore(metrics.clarity),
    },
    {
      explanation: metrics.hasCallToAction
        ? "A clear action invites the reader to respond."
        : "No explicit call to action was detected.",
      label: "Actionability",
      maximumScore: 20,
      score: metrics.hasCallToAction ? 20 : 0,
    },
    {
      explanation: `${metrics.hasQuestion ? "Includes a question" : "No question detected"}; ${metrics.emojiCount} ${metrics.emojiCount === 1 ? "emoji" : "emojis"} detected.`,
      label: "Conversation cues",
      maximumScore: 20,
      score: conversationScore,
    },
    {
      explanation: `${metrics.hashtagCount} ${metrics.hashtagCount === 1 ? "hashtag" : "hashtags"} and ${metrics.hasLink ? "a link" : "no link"} detected.`,
      label: "Discoverability",
      maximumScore: 20,
      score: discoverabilityScore,
    },
  ];
}

function buildStrengths(metrics: ContentAnalysisMetrics) {
  const strengths: string[] = [];

  if (metrics.lengthAssessment === "focused") {
    strengths.push(
      "The post has a focused, broadly useful social-media length.",
    );
  }
  if (metrics.clarity === "clear" || metrics.clarity === "balanced") {
    strengths.push("Sentence length supports quick, comfortable reading.");
  }
  if (metrics.hasCallToAction) {
    strengths.push("A call to action gives readers a clear next step.");
  }
  if (metrics.hasQuestion) {
    strengths.push("The question creates an opening for conversation.");
  }
  if (metrics.hashtagCount >= 1 && metrics.hashtagCount <= 5) {
    strengths.push("The hashtag count is selective rather than crowded.");
  }
  if (metrics.emojiCount >= 1 && metrics.emojiCount <= 3) {
    strengths.push("Emoji use adds emphasis without overwhelming the message.");
  }
  if (metrics.hasLink) {
    strengths.push("The link gives interested readers a direct next resource.");
  }

  return strengths.length > 0
    ? strengths.slice(0, 5)
    : ["The draft provides a concrete starting point that can be refined."];
}

function buildSuggestions(metrics: ContentAnalysisMetrics) {
  const suggestions: string[] = [];

  if (metrics.lengthAssessment === "too-short") {
    suggestions.push(
      "Add one concrete benefit, example, or detail so readers understand why the post matters.",
    );
  } else if (metrics.lengthAssessment === "too-long") {
    suggestions.push(
      "Trim repeated ideas or split the copy into shorter paragraphs to reduce reading effort.",
    );
  }

  if (metrics.clarity === "complex") {
    suggestions.push(
      `Shorten the longest sentences; the current average is ${metrics.averageSentenceLength} words per sentence.`,
    );
  } else if (metrics.clarity === "fragmented") {
    suggestions.push(
      "Connect short fragments into complete sentences so the message feels intentional.",
    );
  }

  if (!metrics.hasCallToAction) {
    suggestions.push(
      "End with one specific call to action, such as asking readers to comment, share, visit, or sign up.",
    );
  }
  if (!metrics.hasQuestion) {
    suggestions.push(
      "Invite replies with a relevant question that readers can answer quickly.",
    );
  }
  if (metrics.hashtagCount === 0) {
    suggestions.push(
      "Consider adding 1–3 relevant hashtags if discovery is important on the target platform.",
    );
  } else if (metrics.hashtagCount > 5) {
    suggestions.push(
      `Reduce the ${metrics.hashtagCount} hashtags to a smaller, more relevant set.`,
    );
  }
  if (metrics.emojiCount > 3) {
    suggestions.push(
      `Reduce the ${metrics.emojiCount} emojis so they support rather than compete with the message.`,
    );
  }

  const refinements = [
    "Lead with the strongest benefit or outcome to make the opening more compelling.",
    "Add a specific detail, result, or proof point to make the message more credible.",
    "Use short paragraphs or line breaks to make the post easier to scan.",
  ];

  for (const refinement of refinements) {
    if (suggestions.length >= 3) break;
    suggestions.push(refinement);
  }

  return suggestions.slice(0, 6);
}

export function analyzeContent(text: string): ContentAnalysisResult {
  const metrics = getMetrics(text.trim());
  const breakdown = buildBreakdown(metrics);

  return {
    breakdown,
    metrics,
    score: clampScore(breakdown.reduce((total, item) => total + item.score, 0)),
    strengths: buildStrengths(metrics),
    suggestions: buildSuggestions(metrics),
  };
}
