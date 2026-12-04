import { useEffect, useReducer, useState } from "react";
import { runReducer, score } from "./gameLogic";
import { mergeRecords, readRecords, recordsForRun, recordsKey, writeRecords } from "./records";

function localStorageIfAvailable() {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function useFamilyGame() {
  const [run, dispatch] = useReducer(runReducer, null);
  const [records, setRecords] = useState(() => readRecords(localStorageIfAvailable()));
  const running = run?.phase === "playing";
  const currentScore = run ? score(run) : 0;
  const advancement = run ? recordsForRun(run).unlocked : 1;
  const activeLevel = run?.level;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) dispatch({ type: "tick" });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, activeLevel]);

  // The records on screen follow the run (adjusted during render, as React recommends)...
  if (currentScore > records.bestScore || advancement > records.unlocked) {
    setRecords(mergeRecords(records, { bestScore: currentScore, unlocked: advancement }));
  }

  // ...and are saved in the browser.
  useEffect(() => {
    if (currentScore === 0) return;
    writeRecords(localStorageIfAvailable(), { bestScore: currentScore, unlocked: advancement });
  }, [currentScore, advancement]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== recordsKey && event.key !== null) return;
      setRecords((previous) => mergeRecords(previous, readRecords(localStorageIfAvailable())));
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return { run, dispatch, records };
}
