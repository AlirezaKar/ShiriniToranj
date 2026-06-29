"use client";

import { useEffect, useState } from "react";
import { fetchManageLessonQuiz, saveManageLessonQuiz } from "@/lib/api/manage";
import { ManageFormSection } from "@/components/manage/forms/ManageFormSection";
import { ManageNumberInput } from "@/components/manage/forms/ManageNumberInput";
import { ManageTextInput } from "@/components/manage/forms/ManageTextInput";
import { fa } from "@/lib/i18n/fa";
import type { ManageCourseQuiz, ManageQuizChoice, ManageQuizQuestion } from "@/types/manage";

type Props = {
  courseSlug: string;
  lessonSlug: string;
  token: string;
};

export function ManageQuizEditor({ courseSlug, lessonSlug, token }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [passingScore, setPassingScore] = useState<number | "">(70);
  const [questions, setQuestions] = useState<ManageQuizQuestion[]>([]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    void fetchManageLessonQuiz(token, courseSlug, lessonSlug)
      .then((quiz) => {
        if (cancelled) return;
        if (quiz) {
          setTitle(quiz.title);
          setPassingScore(quiz.passing_score);
          setQuestions(quiz.questions);
        } else {
          setTitle(fa.quiz.defaultTitle);
          setPassingScore(70);
          setQuestions([]);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : fa.common.error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, token, courseSlug, lessonSlug]);

  function addQuestion() {
    setQuestions((prev) => [
      ...prev,
      {
        text: "",
        order: prev.length,
        choices: [
          { text: "", is_correct: true },
          { text: "", is_correct: false },
        ],
      },
    ]);
  }

  function updateQuestion(index: number, patch: Partial<ManageQuizQuestion>) {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  }

  function removeQuestion(index: number) {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  }

  function updateChoice(qIndex: number, cIndex: number, patch: Partial<ManageQuizChoice>) {
    setQuestions((prev) =>
      prev.map((q, qi) => {
        if (qi !== qIndex) return q;
        return {
          ...q,
          choices: q.choices.map((c, ci) => (ci === cIndex ? { ...c, ...patch } : c)),
        };
      }),
    );
  }

  function addChoice(qIndex: number) {
    setQuestions((prev) =>
      prev.map((q, qi) =>
        qi === qIndex ? { ...q, choices: [...q.choices, { text: "", is_correct: false }] } : q,
      ),
    );
  }

  function setCorrectChoice(qIndex: number, cIndex: number) {
    setQuestions((prev) =>
      prev.map((q, qi) => {
        if (qi !== qIndex) return q;
        return {
          ...q,
          choices: q.choices.map((c, ci) => ({ ...c, is_correct: ci === cIndex })),
        };
      }),
    );
  }

  async function handleSave() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const payload: Partial<ManageCourseQuiz> = {
        title: title.trim() || fa.quiz.defaultTitle,
        passing_score: passingScore === "" ? 70 : passingScore,
        questions: questions.map((q, index) => ({
          ...q,
          order: index,
          choices: q.choices.filter((c) => c.text.trim()),
        })),
      };
      await saveManageLessonQuiz(token, courseSlug, lessonSlug, payload);
      setMessage(fa.manage.forms.saveSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-border/60 bg-muted/20">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
      >
        {fa.quiz.manageTitle}
        <span aria-hidden>{open ? "▾" : "◂"}</span>
      </button>
      {open ? (
        <div className="space-y-4 border-t border-border px-4 py-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">{fa.common.loading}</p>
          ) : (
            <>
              <ManageTextInput id={`quiz-title-${lessonSlug}`} label={fa.quiz.title} value={title} onChange={setTitle} />
              <ManageNumberInput
                id={`quiz-pass-${lessonSlug}`}
                label={fa.quiz.passingScore}
                value={passingScore}
                onChange={setPassingScore}
                min={1}
                max={100}
              />
              {questions.map((question, qIndex) => (
                <div key={qIndex} className="space-y-2 rounded-lg border border-border p-3">
                  <ManageTextInput
                    id={`q-text-${lessonSlug}-${qIndex}`}
                    label={`${fa.quiz.question} ${qIndex + 1}`}
                    value={question.text}
                    onChange={(value) => updateQuestion(qIndex, { text: value })}
                  />
                  <div className="space-y-2 ps-2">
                    {question.choices.map((choice, cIndex) => (
                      <label key={cIndex} className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name={`correct-${lessonSlug}-${qIndex}`}
                          checked={choice.is_correct}
                          onChange={() => setCorrectChoice(qIndex, cIndex)}
                        />
                        <input
                          type="text"
                          value={choice.text}
                          onChange={(e) => updateChoice(qIndex, cIndex, { text: e.target.value })}
                          placeholder={fa.quiz.choicePlaceholder}
                          className="flex-1 rounded border border-border bg-background px-2 py-1"
                        />
                      </label>
                    ))}
                    <button
                      type="button"
                      onClick={() => addChoice(qIndex)}
                      className="text-xs text-primary hover:underline"
                    >
                      {fa.quiz.addChoice}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeQuestion(qIndex)}
                    className="text-xs text-sale hover:underline"
                  >
                    {fa.quiz.removeQuestion}
                  </button>
                </div>
              ))}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={addQuestion}
                  className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
                >
                  {fa.quiz.addQuestion}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSave()}
                  className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
                >
                  {fa.quiz.saveQuiz}
                </button>
              </div>
              {message ? <p className="text-sm text-accent">{message}</p> : null}
              {error ? <p className="text-sm text-sale">{error}</p> : null}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
