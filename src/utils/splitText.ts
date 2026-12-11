export interface TextSegmentInput {
  type?: 'text' | 'break' | 'node';
  text?: string;
  className?: string;
}

export interface WordToken {
  id: string;
  word: string;
  className?: string;
  trailingSpace: boolean;
}

/**
 * Splits a single phrase into clean non-empty word tokens while preserving
 * punctuation attached to words and whether a trailing space should follow.
 */
export function splitPhraseIntoWords(phrase: string): string[] {
  return phrase
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0);
}

/**
 * Builds an ordered list of word tokens across styled text segments,
 * computing trailing spaces cleanly so inline editorial spans never double-space
 * or glue words together.
 */
export function tokenizeTextSegments(segments: TextSegmentInput[]): Array<
  | { kind: 'word'; token: WordToken }
  | { kind: 'break'; id: string }
  | { kind: 'node'; id: string; segmentIndex: number; trailingSpace: boolean }
> {
  const result: Array<
    | { kind: 'word'; token: WordToken }
    | { kind: 'break'; id: string }
    | { kind: 'node'; id: string; segmentIndex: number; trailingSpace: boolean }
  > = [];

  segments.forEach((seg, segIndex) => {
    const nextSeg = segments[segIndex + 1];
    const hasFollowingInline = Boolean(nextSeg && nextSeg.type !== 'break');

    if (seg.type === 'break') {
      result.push({ kind: 'break', id: `br-${segIndex}` });
      return;
    }

    if (seg.type === 'node') {
      result.push({
        kind: 'node',
        id: `node-${segIndex}`,
        segmentIndex: segIndex,
        trailingSpace: hasFollowingInline,
      });
      return;
    }

    const words = splitPhraseIntoWords(seg.text ?? '');
    words.forEach((word, wordIdx) => {
      const isLastInSegment = wordIdx === words.length - 1;
      const nextStartsWithPunctuation =
        isLastInSegment &&
        nextSeg?.type !== 'break' &&
        nextSeg?.type !== 'node' &&
        Boolean(nextSeg?.text && /^[,.;:!?)]/.test(nextSeg.text.trim()));

      result.push({
        kind: 'word',
        token: {
          id: `seg-${segIndex}-w-${wordIdx}`,
          word,
          className: seg.className,
          trailingSpace: (!isLastInSegment || hasFollowingInline) && !nextStartsWithPunctuation,
        },
      });
    });
  });

  return result;
}
