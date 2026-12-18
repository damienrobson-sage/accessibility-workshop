import type {
  ChallengeAttempt,
  ChallengeState,
  ChallengeStates,
} from "../types/challenge";
import { useLocalStorage } from "./useLocalStorage";

const initialStates: ChallengeStates = {};

export function getChallengeCompletion(state: ChallengeState) {
  return typeof state === "boolean" ? state : state?.passed;
}

export function useChallengeStates() {
  return useLocalStorage("challenge-states", initialStates);
}

export function useChallengeAttempt(id: string) {
  const [states, setStates] = useChallengeStates();

  async function validate(evaluate: () => ChallengeAttempt) {
    let attempt: ChallengeAttempt | undefined;
    const saved = await setStates((previous) => {
      if (getChallengeCompletion(previous[id]) === true) return previous;
      attempt = evaluate();
      return { ...previous, [id]: attempt };
    });
    return saved ? attempt : null;
  }

  return [states[id], validate] as const;
}
