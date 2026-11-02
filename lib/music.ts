"use client";

import { useSyncExternalStore } from "react";

// Music (master doc Global rules): off on arrival, never autoplays, plays only on a
// click (the iPod or the settings speaker), and carries across every view. One player
// for the whole site. The track is a placeholder until Ananya's own is in.

export const TRACK = { src: "/audio/placeholder-track.m4a", title: "Track TBD" };

let audio: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

function player() {
  if (!audio) {
    audio = new Audio(TRACK.src);
    audio.loop = true;
    audio.volume = 0.6;
    for (const event of ["play", "pause", "timeupdate", "ended"]) audio.addEventListener(event, emit);
  }
  return audio;
}

export function toggleMusic() {
  const a = player();
  if (a.paused) a.play().catch(() => {});
  else a.pause();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useMusicPlaying() {
  return useSyncExternalStore(subscribe, () => !!audio && !audio.paused, () => false);
}

// How far through the track, 0 to 1
export function useMusicProgress() {
  return useSyncExternalStore(
    subscribe,
    () => (audio && audio.duration ? audio.currentTime / audio.duration : 0),
    () => 0,
  );
}
