"use client";

import { useEffect } from "react";

const AWAY_TITLES = [
  "👀 come back!",
  "don't go :(",
  "i'm still here…",
  "🤨 hello?",
];

export default function TabTitle() {
  useEffect(() => {
    let original = document.title;
    let i = 0;

    const onVisibility = () => {
      if (document.hidden) {
        original = document.title;
        document.title = AWAY_TITLES[i++ % AWAY_TITLES.length];
      } else {
        document.title = original;
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return null;
}
