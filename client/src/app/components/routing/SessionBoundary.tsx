import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { getErrorMessage } from "@/shared/api/errors";
import { Button } from "@/shared/components/Button";
import { EmptyState } from "@/shared/components/EmptyState";
import { KanbotLogo } from "@/shared/components/KanbotLogo";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useMe } from "@/features/auth/hooks/useMe";

const MIN_SPLASH_MS = 2200;

export function SessionBoundary({ children }: { children: ReactNode }) {
  const token = useAuthStore((state) => state.token);
  const { isPending, isError, error, refetch } = useMe();
  const sessionReady = !token || !isPending || isError;
  const sessionReadyRef = useRef(sessionReady);
  sessionReadyRef.current = sessionReady;

  useEffect(() => {
    const splash = document.getElementById("kanbot-splash");
    if (!splash) return;

    const startedAt = Number(splash.dataset.startedAt ?? performance.now());
    const elapsed = performance.now() - startedAt;
    const remaining = Math.max(0, MIN_SPLASH_MS - elapsed);

    const dismiss = () => {
      splash.classList.add("is-leaving");
      window.setTimeout(() => splash.remove(), 180);
    };

    // Schedule dismissal after the minimum display time
    const minTimer = window.setTimeout(() => {
      // After min time elapses, dismiss immediately if session is ready,
      // otherwise wait for the next render (sessionReady becoming true)
      if (sessionReadyRef.current) {
        dismiss();
      } else {
        // Poll until session is ready (covers slow network on first load)
        const poll = window.setInterval(() => {
          if (sessionReadyRef.current) {
            window.clearInterval(poll);
            dismiss();
          }
        }, 50);
        return () => window.clearInterval(poll);
      }
    }, remaining);

    return () => window.clearTimeout(minTimer);
    // Run once on mount — the ref keeps sessionReady in sync without re-running
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (token && isPending) {
    return null
  }

  if (token && isError && error) {
    return (
      <div className="grid min-h-dvh place-content-center justify-items-center gap-4 px-4 text-center">
        <KanbotLogo size={120} />
        <EmptyState
          title="Your session could not be checked"
          description={getErrorMessage(error)}
          error
          action={<Button onClick={() => void refetch()}>Try again</Button>}
        />
      </div>
    );
  }

  return children;
}
