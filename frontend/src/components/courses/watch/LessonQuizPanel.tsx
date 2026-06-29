"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { submitLessonQuiz } from "@/lib/api/courses";
import { fa } from "@/lib/i18n/fa";
import type { CourseQuiz } from "@/types/api";

type Props = {
  courseSlug: string;
  lessonSlug: string;
  quiz: CourseQuiz;
};

export function LessonQuizPanel({ courseSlug, lessonSlug, quiz }: Props) {
  const { token } = useAuth();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    const payload = quiz.questions
      .filter((q) => answers[q.id] != null)
      .map((q) => ({ question_id: q.id, choice_id: answers[q.id] }));
    if (payload.length !== quiz.questions.length) {
      setError(fa.quiz.answerAll);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await submitLessonQuiz(token, courseSlug, lessonSlug, payload);
      setResult({ score: response.score, passed: response.passed });
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-muted/20 p-5">
      <h2 className="text-lg font-bold">{quiz.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {fa.quiz.passingScoreHint(quiz.passing_score)}
      </p>
      {result ? (
        <div
          className={`mt-4 rounded-lg p-4 text-sm ${result.passed ? "bg-accent/10 text-accent-foreground" : "bg-sale/10 text-sale"}`}
        >
          {result.passed ? fa.quiz.passed(result.score) : fa.quiz.failed(result.score, quiz.passing_score)}
        </div>
      ) : null}
      <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-5">
        {quiz.questions.map((question, index) => (
          <fieldset key={question.id} className="space-y-2">
            <legend className="text-sm font-medium">
              {index + 1}. {question.text}
            </legend>
            {question.choices.map((choice) => (
              <label key={choice.id} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name={`q-${question.id}`}
                  checked={answers[question.id] === choice.id}
                  onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: choice.id }))}
                />
                {choice.text}
              </label>
            ))}
          </fieldset>
        ))}
        {error ? <p className="text-sm text-sale">{error}</p> : null}
        <button
          type="submit"
          disabled={busy || !token}
          className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
        >
          {token ? fa.quiz.submit : fa.courses.loginForMaterials}
        </button>
      </form>
    </section>
  );
}
