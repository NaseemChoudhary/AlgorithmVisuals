import { useState, useCallback, useEffect, useRef } from 'react';

export function buildLPSArray(pattern) {
  const lps = new Array(pattern.length).fill(0);
  let len = 0;
  let i = 1;
  while (i < pattern.length) {
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      i += 1;
    } else if (len !== 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i += 1;
    }
  }
  return lps;
}

// Generates steps for the naive string matching algorithm
export function* naiveGenerator(text, pattern) {
  let comparisons = 0;
  const textHitMap = new Array(text.length).fill(0);
  let repeatedChecks = 0;
  for (let i = 0; i <= text.length - pattern.length; i++) {
    let j = 0;
    while (j < pattern.length) {
      comparisons++;
      textHitMap[i + j] += 1;
      if (textHitMap[i + j] > 1) {
        repeatedChecks += 1;
      }
      const isMatch = text[i + j] === pattern[j];
      
      yield {
        type: 'COMPARE',
        textIndex: i + j,
        patternIndex: j,
        patternShift: i,
        isMatch,
        comparisons,
        repeatedChecks,
        textHitMap: [...textHitMap],
      };

      if (!isMatch) {
        yield {
          type: 'MISMATCH_RESET',
          textIndex: i + j,
          patternIndex: j,
          patternShift: i,
          comparisons,
          repeatedChecks,
          textHitMap: [...textHitMap],
        };
        break;
      }
      j++;
    }
    if (j === pattern.length) {
      yield {
        type: 'MATCH_FOUND',
        textIndex: i,
        patternShift: i,
        comparisons,
        repeatedChecks,
        textHitMap: [...textHitMap],
      };
    }
  }
  yield { type: 'DONE', comparisons, repeatedChecks, textHitMap };
}

// Generates steps for building the LPS array
export function* lpsGenerator(pattern) {
  const lps = new Array(pattern.length).fill(0);
  let len = 0;
  let i = 1;
  
  yield {
    type: 'INIT',
    lps: [...lps],
    i: 1,
    len: 0,
    patternIndex: 0,
  };

  while (i < pattern.length) {
    const isMatch = pattern[i] === pattern[len];
    yield {
      type: 'COMPARE',
      i,
      len,
      isMatch,
      lps: [...lps],
    };

    if (isMatch) {
      len++;
      lps[i] = len;
      yield {
        type: 'MATCH',
        i,
        len,
        lps: [...lps],
      };
      i++;
    } else {
      if (len !== 0) {
        len = lps[len - 1];
        yield {
          type: 'FALLBACK',
          i,
          len,
          lps: [...lps],
        };
      } else {
        lps[i] = 0;
        yield {
          type: 'MISMATCH_ZERO',
          i,
          len: 0,
          lps: [...lps],
        };
        i++;
      }
    }
  }
  yield { type: 'DONE', lps };
}

// Generates steps for the KMP string matching algorithm
export function* kmpGenerator(text, pattern, lps) {
  let i = 0; // index for text
  let j = 0; // index for pattern
  let comparisons = 0;
  const textHitMap = new Array(text.length).fill(0);
  let skippedComparisons = 0;

  yield {
    type: 'INIT',
    textIndex: 0,
    patternIndex: 0,
    patternShift: 0,
    comparisons: 0,
  };

  while ((text.length - i) >= (pattern.length - j)) {
    comparisons++;
    textHitMap[i] += 1;
    const isMatch = pattern[j] === text[i];
    
    yield {
      type: 'COMPARE',
      textIndex: i,
      patternIndex: j,
      patternShift: i - j,
      isMatch,
      comparisons,
      textHitMap: [...textHitMap],
      skippedComparisons,
    };

    if (isMatch) {
      j++;
      i++;
      
      if (j === pattern.length) {
        yield {
          type: 'MATCH_FOUND',
          textIndex: i - 1,
          patternIndex: j - 1,
          patternShift: i - j,
          comparisons,
          textHitMap: [...textHitMap],
          skippedComparisons,
        };
        
        j = lps[j - 1];
        
        yield {
          type: 'JUMP',
          textIndex: i,
          patternIndex: j,
          patternShift: i - j,
          jumpValue: j,
          comparisons,
          textHitMap: [...textHitMap],
          skippedComparisons,
        };
      }
    } else {
      if (j !== 0) {
        const oldJ = j;
        const fallBackTo = lps[j - 1];
        skippedComparisons += oldJ - fallBackTo;
        j = fallBackTo;
        yield {
          type: 'JUMP',
          textIndex: i,
          patternIndex: j,
          patternShift: i - j,
          jumpValue: fallBackTo,
          comparisons,
          skippedComparisons,
          textHitMap: [...textHitMap],
        };
      } else {
        i = i + 1;
        yield {
          type: 'MISMATCH_ZERO',
          textIndex: i,
          patternIndex: 0,
          patternShift: i,
          comparisons,
          textHitMap: [...textHitMap],
          skippedComparisons,
        };
      }
    }
  }
  yield { type: 'DONE', comparisons, textHitMap, skippedComparisons };
}

export function runNaiveSummary(text, pattern) {
  let comparisons = 0;
  const textHitMap = new Array(text.length).fill(0);
  for (let i = 0; i <= text.length - pattern.length; i++) {
    let j = 0;
    while (j < pattern.length) {
      comparisons += 1;
      textHitMap[i + j] += 1;
      if (text[i + j] !== pattern[j]) break;
      j += 1;
    }
  }
  return {
    comparisons,
    repeatedChecks: textHitMap.filter((value) => value > 1).length,
    textHitMap,
  };
}

export function runKMPSummary(text, pattern) {
  const lps = buildLPSArray(pattern);
  let i = 0;
  let j = 0;
  let comparisons = 0;
  let skippedComparisons = 0;
  const textHitMap = new Array(text.length).fill(0);
  while ((text.length - i) >= (pattern.length - j)) {
    comparisons += 1;
    textHitMap[i] += 1;
    if (pattern[j] === text[i]) {
      i += 1;
      j += 1;
      if (j === pattern.length) {
        j = lps[j - 1];
      }
    } else if (j !== 0) {
      const oldJ = j;
      j = lps[j - 1];
      skippedComparisons += oldJ - j;
    } else {
      i += 1;
    }
  }
  return {
    comparisons,
    skippedComparisons,
    textHitMap,
  };
}

// Custom hook to manage the state and playback of an algorithm generator
export function useAlgStepper(generatorFn, args = []) {
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(800);
  
  const timerRef = useRef(null);

  useEffect(() => {
    // Initialize the steps array when args change
    const gen = generatorFn(...args);
    const newSteps = [];
    let result = gen.next();
    while (!result.done) {
      newSteps.push(result.value);
      result = gen.next();
    }
    // Also push the final DONE state
    if (result.value) {
      newSteps.push(result.value);
    }
    setSteps(newSteps);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [generatorFn, JSON.stringify(args)]);

  const stepForward = useCallback(() => {
    setCurrentStepIndex(prev => Math.min(prev + 1, steps.length - 1));
  }, [steps.length]);

  const stepBackward = useCallback(() => {
    setCurrentStepIndex(prev => Math.max(prev - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (currentStepIndex >= steps.length - 1) {
      setCurrentStepIndex(0); // auto restart if at end
      setIsPlaying(true);
      return;
    }
    setIsPlaying(prev => !prev);
  }, [currentStepIndex, steps.length]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setTimeout(() => {
        if (currentStepIndex < steps.length - 1) {
          stepForward();
        } else {
          setIsPlaying(false);
        }
      }, playbackSpeed);
    }
    return () => clearTimeout(timerRef.current);
  }, [isPlaying, currentStepIndex, playbackSpeed, stepForward, steps.length]);

  return {
    currentStep: steps[currentStepIndex] || null,
    progress: steps.length > 0 ? currentStepIndex / (steps.length - 1) : 0,
    isPlaying,
    togglePlay,
    stepForward,
    stepBackward,
    reset,
    setPlaybackSpeed,
    playbackSpeed,
    isDone: currentStepIndex >= steps.length - 1,
    steps,
    currentStepIndex
  };
}
