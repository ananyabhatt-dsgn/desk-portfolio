"use client";

import { useState } from "react";
import type { BoardItem } from "@/lib/board-layout";
import styles from "./WordsEditor.module.css";

// The board's words editor (16 Dec, Ananya). Open the site with ?words=1, look up at the board
// and click a pile: over each photo in the spread, its caption can be typed straight onto the
// polaroid's bottom border, × takes the photo off the board (click again to keep it), and the
// speech mark leaves a note for Claude ("crop closer on my face"). Changes wait in a draft across
// piles until "Save", which writes them into content/board/board.md (app/api/board-words).
// Big screen only; the published site never shows it.

export type WordsDraft = { captions: Record<string, string>; remove: string[]; notes: Record<string, string> };
export const emptyDraft: WordsDraft = { captions: {}, remove: [], notes: {} };

export function WordsOverlay({ item, draft, onDraft }: { item: BoardItem; draft: WordsDraft; onDraft: (d: WordsDraft) => void }) {
  const [noteOpen, setNoteOpen] = useState(Boolean(draft.notes[item.id]));
  if (item.kind !== "polaroid") return null;
  const caption = draft.captions[item.id] ?? item.caption;
  const removed = draft.remove.includes(item.id);
  const note = draft.notes[item.id] ?? "";
  return (
    <div className={styles.overlay} data-removed={removed || undefined}>
      <input
        className={styles.caption}
        value={caption}
        placeholder="add a title"
        maxLength={60}
        aria-label="Title on this photo"
        onChange={(e) => onDraft({ ...draft, captions: { ...draft.captions, [item.id]: e.target.value } })}
        onKeyDown={(e) => e.stopPropagation()}
      />
      <button
        type="button"
        className={styles.remove}
        aria-pressed={removed}
        title={removed ? "Keep this photo" : "Take this photo off the board"}
        onClick={() => onDraft({ ...draft, remove: removed ? draft.remove.filter((id) => id !== item.id) : [...draft.remove, item.id] })}
      >
        {removed ? "↺" : "×"}
      </button>
      {removed && <span className={styles.removedLabel}>will be removed</span>}
      <button type="button" className={styles.noteButton} data-has={note ? true : undefined} title="Leave a note for Claude" onClick={() => setNoteOpen((o) => !o)}>
        ✎
      </button>
      {noteOpen && (
        <textarea
          className={styles.note}
          value={note}
          placeholder="note for Claude, e.g. crop closer on my face"
          aria-label="Note for Claude about this photo"
          autoFocus
          onChange={(e) => onDraft({ ...draft, notes: { ...draft.notes, [item.id]: e.target.value } })}
          onKeyDown={(e) => e.stopPropagation()}
        />
      )}
    </div>
  );
}

export function WordsBar({ draft, onDraft }: { draft: WordsDraft; onDraft: (d: WordsDraft) => void }) {
  const [state, setState] = useState<"idle" | "saving" | "error">("idle");
  const count = Object.keys(draft.captions).length + draft.remove.length + Object.values(draft.notes).filter((n) => n.trim()).length;
  const save = async () => {
    setState("saving");
    try {
      const res = await fetch("/api/board-words", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(draft) });
      if (!res.ok) throw new Error();
      onDraft(emptyDraft);
      window.location.reload();
    } catch {
      setState("error");
    }
  };
  return (
    <div className={styles.bar} onClick={(e) => e.stopPropagation()}>
      <span>{state === "saving" ? "Saving…" : state === "error" ? "Couldn't save. Is the site running?" : count ? `${count} change${count > 1 ? "s" : ""} not saved yet` : "Words editor: type a title, × to remove, ✎ for a note"}</span>
      {count > 0 && (
        <>
          <button type="button" onClick={() => onDraft(emptyDraft)} disabled={state === "saving"}>
            Undo all
          </button>
          <button type="button" className={styles.save} onClick={save} disabled={state === "saving"}>
            Save
          </button>
        </>
      )}
    </div>
  );
}
