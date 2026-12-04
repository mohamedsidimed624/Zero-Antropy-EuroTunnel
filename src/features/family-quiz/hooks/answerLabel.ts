import { questionItems } from "../data/challenges";
import type { Answer, Language, Question } from "../types";

export function answerLabel(question: Question, answer: Answer, language: Language) {
  if (typeof answer === "number" && "options" in question) return question.options[answer]?.[language] ?? "";
  if (!Array.isArray(answer)) return "";
  if (question.kind === "match") {
    return answer.map((item, index) => question.pairs[index]?.left[language] + " = " + question.pairs[item]?.right[language]).join(" · ");
  }
  const items = questionItems(question);
  return answer.map((item) => items[item]?.[language]).join(" → ");
}
