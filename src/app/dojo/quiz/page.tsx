import type { Metadata } from "next";
import { QUIZ_QUESTIONS } from "@/domain/dojo/quiz-data";
import { QuizClient } from "@/components/dojo/quiz-client";

export const metadata: Metadata = {
  title: "Pattern-Spotting Quiz",
};

export default function QuizPage() {
  return <QuizClient questions={[...QUIZ_QUESTIONS]} />;
}
