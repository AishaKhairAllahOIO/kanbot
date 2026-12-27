
import { useEffect, useState, type FormEvent } from "react";
import confetti from "canvas-confetti";
import { useNavigate } from "react-router";

import { getErrorMessage } from "@/shared/api/errors";
import type { Sprint, SprintBoardResponse } from "@/shared/types/api";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { useSummarizeSprint } from "@/features/ai/hooks/useSummarizeSprint";
import { AiErrorState } from "@/features/ai/components/AiErrorState";
import { useCompleteSprint } from "@/features/sprints/hooks/useCompleteSprint";
import { SprintCelebrationIllustration } from "./SprintCelebrationIllustration";

interface CompleteSprintDialogProps {
  open: boolean;
  sprint: Sprint;
  board: SprintBoardResponse;
  plannedSprints: Sprint[];
  onOpenChange: (open: boolean) => void;
}

export function CompleteSprintDialog({
  open,
  sprint,
  board,
  plannedSprints,
  onOpenChange,
}: CompleteSprintDialogProps) {
  const navigate = useNavigate();

  const sprintMutations = useCompleteSprint(sprint.projectId);
  const summarizeSprint = useSummarizeSprint();

  const [moveUnfinishedTo, setMoveUnfinishedTo] = useState("backlog");
  const [generateSummary, setGenerateSummary] = useState(false);
  const [error, setError] = useState("");
  const [summaryError, setSummaryError] = useState("");
  const [sprintCompleted, setSprintCompleted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const allTodos = Object.values(board.columns).flat();

  const doneCount = board.columns.done.length;
  const notDoneCount = allTodos.length - doneCount;

  const totalPoints = allTodos.reduce(
    (sum, todo) => sum + (todo.storyPoints ?? 0),
    0,
  );

  const donePoints = board.columns.done.reduce(
    (sum, todo) => sum + (todo.storyPoints ?? 0),
    0,
  );

  // Confetti is triggered only when the celebration screen appears.
  useEffect(() => {
    if (!open || !showCelebration) return;

    const colors = [
      "#8B5CF6",
      "#A78BFA",
      "#C4B5FD",
      "#F6C96B",
      "#FDE68A",
      "#FFFFFF",
    ];

    const launchCenter = () => {
      confetti({
        particleCount: 65,
        spread: 85,
        startVelocity: 42,
        gravity: 0.95,
        scalar: 0.95,
        origin: { x: 0.5, y: 0.48 },
        colors,
        disableForReducedMotion: true,
      });
    };

    const launchLeft = () => {
      confetti({
        particleCount: 35,
        angle: 60,
        spread: 65,
        startVelocity: 38,
        origin: { x: 0.05, y: 0.62 },
        colors,
        disableForReducedMotion: true,
      });
    };

    const launchRight = () => {
      confetti({
        particleCount: 35,
        angle: 120,
        spread: 65,
        startVelocity: 38,
        origin: { x: 0.95, y: 0.62 },
        colors,
        disableForReducedMotion: true,
      });
    };

    launchCenter();

    const timers = [
      window.setTimeout(launchLeft, 250),
      window.setTimeout(launchRight, 400),
      window.setTimeout(launchCenter, 750),
    ];

    return () => {
      timers.forEach(window.clearTimeout);
    };
  }, [open, showCelebration]);

  async function complete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (sprintCompleted || sprintMutations.isPending) return;

    setError("");
    setSummaryError("");

    try {
      await sprintMutations.mutateAsync({
        sprintId: sprint.id,
        body: { moveUnfinishedTo },
      });

      // Mark the sprint as completed.
      // Do not close the dialog or navigate here.
      setSprintCompleted(true);

      if (generateSummary) {
        try {
          await summarizeSprint.mutateAsync(sprint.id);
        } catch (cause) {
          setSummaryError(getErrorMessage(cause));
          return;
        }
      }

      // Stay in the same dialog and display the celebration.
      setShowCelebration(true);
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  async function retrySummary() {
    setSummaryError("");

    try {
      await summarizeSprint.mutateAsync(sprint.id);

      // Display celebration after successful retry.
      // No navigation or dialog closing here.
      setShowCelebration(true);
    } catch (cause) {
      setSummaryError(getErrorMessage(cause));
    }
  }

  // This is the ONLY function that navigates to sprint history.
  function goToSprintHistory() {
    onOpenChange(false);
    navigate(`/projects/${sprint.projectId}/sprints`);
  }

  function handleOpenChange(nextOpen: boolean) {
    // Reset the dialog only when opening it again.
    if (nextOpen) {
      setError("");
      setSummaryError("");
      setSprintCompleted(false);
      setShowCelebration(false);
      setGenerateSummary(false);
      setMoveUnfinishedTo("backlog");
    }

    onOpenChange(nextOpen);
  }

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={
        showCelebration
          ? "Sprint completed!"
          : `Complete ${sprint.name}`
      }
      description={
        showCelebration
          ? "You've made great progress. Keep it going!"
          : "Choose where unfinished todos should go."
      }
      size="form"
    >
      {showCelebration ? (
        <div className="grid justify-items-center gap-5 py-2 text-center">
          <SprintCelebrationIllustration />

          <div className="grid gap-2">
            <h3 className="text-xl font-semibold text-ink">
              Sprint completed!
            </h3>

            <p className="text-body text-muted">
              Great work! You've successfully completed{" "}
              <span className="font-medium text-brand">
                {sprint.name}
              </span>
              .
            </p>
          </div>

          <div className="grid w-full grid-cols-2 divide-x divide-line rounded-xl border border-line bg-surface-secondary p-4">
            <div className="grid gap-1">
              <span className="text-caption text-muted">
                Todos done
              </span>

              <span className="text-xl font-semibold text-ink">
                {doneCount}
              </span>
            </div>

            <div className="grid gap-1">
              <span className="text-caption text-muted">
                Story points
              </span>

              <span className="text-xl font-semibold text-ink">
                {donePoints} / {totalPoints}
              </span>
            </div>
          </div>

          {generateSummary && (
            <p className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand/5 px-4 py-3 text-small text-brand">
              <span aria-hidden="true">✦</span>
              Your AI summary is ready in Sprints history.
            </p>
          )}

          <div className="grid w-full gap-2">
            <Button
              type="button"
              variant="primary"
              onClick={goToSprintHistory}
            >
              View Sprints History
            </Button>
          </div>
        </div>
      ) : (
        <form className="grid gap-5" onSubmit={complete}>
          <div className="grid gap-1">
            <p className="text-body font-medium text-ink">
              {doneCount} todos done, {notDoneCount} not finished
            </p>

            <p className="text-small text-muted">
              {donePoints} of {totalPoints} story points completed.
            </p>
          </div>

          <fieldset
            className="grid gap-3"
            disabled={sprintCompleted}
          >
            <legend className="mb-3 text-small font-medium text-ink">
              Move unfinished to:
            </legend>

            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <label className="flex items-center gap-2 text-body text-ink">
                <input
                  type="radio"
                  name="unfinished-destination"
                  value="backlog"
                  checked={moveUnfinishedTo === "backlog"}
                  onChange={(event) =>
                    setMoveUnfinishedTo(event.target.value)
                  }
                  className="size-4 accent-brand"
                />
                Backlog
              </label>

              {plannedSprints.map((planned) => (
                <label
                  key={planned.id}
                  className="flex items-center gap-2 text-body text-ink"
                >
                  <input
                    type="radio"
                    name="unfinished-destination"
                    value={planned.id}
                    checked={moveUnfinishedTo === planned.id}
                    onChange={(event) =>
                      setMoveUnfinishedTo(event.target.value)
                    }
                    className="size-4 accent-brand"
                  />
                  {planned.name}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-1 border-t border-line pt-4">
            <label className="flex items-center gap-2 text-body text-ink">
              <input
                type="checkbox"
                checked={generateSummary}
                disabled={sprintCompleted}
                onChange={(event) =>
                  setGenerateSummary(event.target.checked)
                }
                className="size-4 accent-brand"
              />

              Generate AI summary
            </label>

            <p className="ps-6 text-caption text-muted">
              Opens the summary in Sprints history. AI can make mistakes,
              review before saving.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-small text-danger">
              {error}
            </p>
          )}

          {summaryError && (
            <AiErrorState
              message={summaryError}
              onRetry={() => void retrySummary()}
            />
          )}

          <footer className="flex justify-end gap-2 border-t border-line pt-4">
            <Button
              type="button"
              disabled={
                sprintMutations.isPending ||
                summarizeSprint.isPending
              }
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="primary"
              loading={
                sprintMutations.isPending ||
                summarizeSprint.isPending
              }
              disabled={sprintCompleted}
            >
              Complete sprint
            </Button>
          </footer>
        </form>
      )}
    </Modal>
  );
}
