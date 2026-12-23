/** Writing drafts live in this browser only, one per task. */

const draftKey = (id: string) => `fluentpilot:writing:${id}`;

export function loadDraft(id: string): string {
  try {
    return localStorage.getItem(draftKey(id)) ?? "";
  } catch {
    return "";
  }
}

export function saveDraft(id: string, text: string): void {
  try {
    if (text.trim()) localStorage.setItem(draftKey(id), text);
    else localStorage.removeItem(draftKey(id));
  } catch {
    // Private mode: the draft just isn't kept.
  }
}

export function hasDraft(id: string): boolean {
  return loadDraft(id).trim() !== "";
}
