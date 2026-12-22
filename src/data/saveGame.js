// CLASS 10: Use the original meter names and count to check a save.
import { startingMeters } from "./chapter1.js";

// CLASS 10: All three functions use the same storage key.
const key = "suzhou2035-pre-save";

// CLASS 10: Only the ending saves final scores. Chapter checkpoints default to false.
export function saveGame(currentChapterIndex, meters, isGameComplete = false) {
  // CLASS 10: The browser may block storage or run out of space.
  try {
    // CLASS 10: stringify turns the object into text. setItem replaces the previous save.
    localStorage.setItem(key, JSON.stringify({ currentChapterIndex, meters, isGameComplete }));
    // CLASS 10: Tell App that the browser saved the data.
    return true;
  } catch {
    // CLASS 10: Let App warn the player and keep the game running.
    return false;
  }
}

// CLASS 10: Use the number of playable chapters to check the saved index.
export function loadGame(chapterCount) {
  // CLASS 10: Reading storage or parsing damaged JSON can fail.
  try {
    // CLASS 10: Parse the saved text and check it before showing Continue.
    // CLASS 10: getItem reads text. JSON.parse turns it back into an object.
    const data = JSON.parse(localStorage.getItem(key));
    // CLASS 10: A missing save means the player can start a new game.
    if (!data) return null;
    // CLASS 10: Destructuring gives us two fields from the saved object.
    const { currentChapterIndex, meters } = data;
    // CLASS 10: An array index must be a whole number starting at zero.
    if (!Number.isInteger(currentChapterIndex) || currentChapterIndex < 0 ||
        // CLASS 10: With two chapters, only indexes 0 and 1 exist.
        currentChapterIndex >= chapterCount) return null;
    // CLASS 10: Check the array length before looking at individual scores.
    if (!Array.isArray(meters) || meters.length !== startingMeters.length) return null;
    // CLASS 10: every returns true only if all meters pass the checks.
    const valid = startingMeters.every((meter, i) =>
      // CLASS 10: Check the name at position i and reject missing or nonnumeric values.
      meters[i]?.name === meter.name && Number.isFinite(meters[i].value) &&
      // CLASS 10: Both limits are allowed, including 0 and 100.
      meters[i].value >= 0 && meters[i].value <= 100
    );
    // CLASS 10: Ignore the entire save if even one score fails.
    if (!valid) return null;
    // CLASS 10: Older saves have no completion flag and still open the chapter.
    return { currentChapterIndex, meters, isGameComplete: data.isGameComplete === true };
  } catch {
    // CLASS 10: Treat unreadable data as no save so Home can still open.
    return null;
  }
}

// CLASS 10: New Game calls this before resetting React state.
export function clearSave() {
  // CLASS 10: Storage access can fail even when deleting a save.
  try {
    // CLASS 10: Remove only this game's checkpoint.
    localStorage.removeItem(key);
    // CLASS 10: The key is now absent, even if it was already missing.
    return true;
  } catch {
    // CLASS 10: Report the failure so App can protect an existing checkpoint.
    return false;
  }
}
