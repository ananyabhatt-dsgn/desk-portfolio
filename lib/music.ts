"use client";

import { useSyncExternalStore } from "react";

// Music (master doc Global rules): off on arrival, never autoplays, plays only on a
// click (the iPod or the settings speaker), and carries across every view. One player
// for the whole site, one track on a loop (16 Nov): "Chillhop Beat \"Thousand Miles\"" by Music Unlimited (its Pixabay title; 15 Dec),
// from Pixabay (Pixabay Content License: free, credit optional, not offered as a download).
// Original mp3 in data/source-photos; this is a 128 kbps AAC copy made with afconvert.

export const TRACK = { src: "/audio/thousand-miles.m4a", title: "Chillhop Beat \"Thousand Miles\"", artist: "Music Unlimited" };

let audio: HTMLAudioElement | null = null;
// The state the iPod shows, read from the player only when it reports a change. Reading
// currentTime live gave a slightly different number on every read in Safari, which React
// takes for an endless change: the iPod froze the page with an error (16 Nov).
let playing = false;
let progress = 0;
const listeners = new Set<() => void>();
const emit = () => {
  if (audio) {
    playing = !audio.paused;
    progress = audio.duration ? audio.currentTime / audio.duration : 0;
  }
  listeners.forEach((fn) => fn());
};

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
  return useSyncExternalStore(subscribe, () => playing, () => false);
}

// How far through the track, 0 to 1
export function useMusicProgress() {
  return useSyncExternalStore(subscribe, () => progress, () => 0);
}
