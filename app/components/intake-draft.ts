"use client";

import { useSyncExternalStore } from "react";

export type IntakeDraft = {
  name: string;
  email: string;
  phone: string;
  instagram_handle: string;
  facebook_handle: string;
  location: string;
  age: string;
  height: string;
  weight: string;
  position: string;
  playing_experience: string;
  college_experience: string;
  pro_experience: string;
  passport_status: string;
  willing_to_travel: string;
  career_intentions: string;
  highlight_video_url: string;
  full_game_film_url: string;
  availability: string;
  goals: string;
};

export const emptyIntakeDraft: IntakeDraft = {
  name: "",
  email: "",
  phone: "",
  instagram_handle: "",
  facebook_handle: "",
  location: "",
  age: "",
  height: "",
  weight: "",
  position: "",
  playing_experience: "",
  college_experience: "",
  pro_experience: "",
  passport_status: "",
  willing_to_travel: "",
  career_intentions: "",
  highlight_video_url: "",
  full_game_film_url: "",
  availability: "",
  goals: "",
};

const storageKey = "az-exclusive-hoops-intake";
const listeners = new Set<() => void>();
let cachedDraft: IntakeDraft | null = null;

export function useIntakeDraft() {
  const draft = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    () => emptyIntakeDraft,
  );

  function updateDraft(updates: Partial<IntakeDraft>) {
    const currentDraft = getClientSnapshot();
    cachedDraft = { ...currentDraft, ...updates };
    window.localStorage.setItem(storageKey, JSON.stringify(cachedDraft));
    emitChange();
  }

  function clearDraft() {
    window.localStorage.removeItem(storageKey);
    cachedDraft = emptyIntakeDraft;
    emitChange();
  }

  return { draft, updateDraft, clearDraft };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getClientSnapshot(): IntakeDraft {
  if (cachedDraft) return cachedDraft;

  const savedDraft = window.localStorage.getItem(storageKey);
  if (!savedDraft) {
    cachedDraft = emptyIntakeDraft;
    return emptyIntakeDraft;
  }

  let nextDraft: IntakeDraft;
  try {
    nextDraft = { ...emptyIntakeDraft, ...JSON.parse(savedDraft) };
  } catch {
    window.localStorage.removeItem(storageKey);
    nextDraft = emptyIntakeDraft;
  }

  cachedDraft = nextDraft;
  return nextDraft;
}

function emitChange() {
  listeners.forEach((listener) => listener());
}
