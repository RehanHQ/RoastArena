"use client";

import { useEffect, useMemo, useState } from "react";
import type { BattleRecord } from "@/lib/battle";

const STORAGE_KEY = "roast-arena-history-v1";

export function useBattleHistory() {
  const [history, setHistory] = useState<BattleRecord[]>([]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored) as BattleRecord[]);
      }
    } catch {
      setHistory([]);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 24)));
    } catch {
      // Local storage can be unavailable in private browsing or locked-down browsers.
    }
  }, [history]);

  const actions = useMemo(
    () => ({
      addBattle(record: BattleRecord) {
        setHistory((current) => [record, ...current.filter((item) => item.id !== record.id)].slice(0, 24));
      },
      toggleFavorite(id: string) {
        setHistory((current) =>
          current.map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item))
        );
      },
      clearHistory() {
        setHistory([]);
      }
    }),
    []
  );

  return { history, ...actions };
}
