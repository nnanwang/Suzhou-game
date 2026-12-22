// Import React and useState.
// useState lets a component remember a value that can change.
import React, { useState } from "react";

// Import the components used on the Home screen.
import Header from "./components/Header";
import Menu from "./components/Menu";
import AboutModal from "./components/AboutModal";
import CityIllustration from "./components/CityIllustration";

// Import the two game screens that appear after Home.
// CLASS 10: Use the same screen for a new ending and a saved ending.
import EndingScreen from "./components/EndingScreen";
// CLASS 10: Import the helpers that write, read and remove browser data.
import { saveGame, loadGame, clearSave } from "./data/saveGame";
import ChapterHub from "./components/ChapterHub";
import ChapterScreen from "./components/ChapterScreen";
import { gameChapters } from "./data/gameChapters";
import { startingMeters } from "./data/chapter1";
import { applyPolicyEffects } from "./data/policyEffects";

// App is the top-level component and controls navigation between major screens.
function App() {
  // isAboutOpen remembers whether the About modal should be visible.
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // currentScreen controls our simple game flow without React Router.
  // "home" is the initial value, so the Home screen appears first.
  const [currentScreen, setCurrentScreen] = useState("home");

  // CLASS 9: App owns values that must survive a chapter change.
  // CLASS 10: Read the save during initialization. Stay on Home until the player chooses.
  const [checkpoint, setCheckpoint] = useState(() => loadGame(gameChapters.length));
  // CLASS 10: Use ?. to read saved scores safely. Use ?? to fall back to the initial scores.
  const [meters, setMeters] = useState(checkpoint?.meters ?? startingMeters);
  // CLASS 10: Index 0 opens Chapter 1. A saved index of 1 opens Chapter 2.
  const [currentChapterIndex, setCurrentChapterIndex] = useState(checkpoint?.currentChapterIndex ?? 0);
  // CLASS 10: Loading a save leaves the player on Home until they choose Continue.
  const [hasStarted, setHasStarted] = useState(false);
  // CLASS 9: Array indexes start at 0; chapter IDs start at 1.
  const currentChapter = gameChapters[currentChapterIndex];
  const nextChapter = gameChapters[currentChapterIndex + 1];

  // CLASS 9: Begin and Resume open the same active chapter.
  function handleOpenChapter() {
    setHasStarted(true);
    setCurrentScreen("chapter");
  }
  // CLASS 9: The chapter sends a policy; App updates the shared meters.
  function handleApplyPolicy(policy) {
    setMeters((previous) => applyPolicyEffects(previous, policy.effects));
  }
  // CLASS 10: Continue saves the next chapter after the policy changes the scores.
  function handleNextChapter() {
    // CLASS 10: The last chapter has no next checkpoint.
    if (!nextChapter) return;
    // CLASS 10: Save only when crossing into the next chapter.
    const nextIndex = currentChapterIndex + 1;
    // CLASS 10: Omitting the third argument uses the default completion flag of false.
    if (saveGame(nextIndex, meters)) {
      // CLASS 10: Keep a copy in React so Home can offer Continue immediately.
      setCheckpoint({ currentChapterIndex: nextIndex, meters });
    } else {
      // CLASS 10: The current tab can still advance if storage fails.
      window.alert("Checkpoint not saved. You can keep playing in this tab.");
    }
    // CLASS 10: Changing the index gives ChapterScreen a new key and a fresh report.
    setCurrentChapterIndex(nextIndex);
  }

  // CLASS 10: Save the final scores after the last policy has taken effect.
  function handleFinishGame() {
    // CLASS 10: Keep the last index and pass true to mark the game complete.
    if (!saveGame(currentChapterIndex, meters, true)) {
      // CLASS 10: Without a successful write, a reload cannot restore this new ending.
      window.alert("Ending not saved. You can still view it in this tab.");
    }
    // CLASS 10: Remember completion in this tab so Home can show View Ending.
    setCheckpoint({ currentChapterIndex, meters, isGameComplete: true });
    // CLASS 10: Display the ending using the scores already in App.
    setCurrentScreen("ending");
  }

  // CLASS 10: New Game and Play Again share this reset function.
  function handleNewGame() {
    // CLASS 10: If progress exists, Cancel exits before anything changes.
    if ((hasStarted || checkpoint) && !window.confirm("Start over and erase your progress?")) return;
    // CLASS 10: Stop if the browser could not delete a known save.
    if (!clearSave() && checkpoint) {
      // CLASS 10: Explain why the previous progress is still available.
      window.alert("Could not remove the checkpoint. Check your browser storage settings.");
      // CLASS 10: Skip all reset steps below.
      return;
    }
    // CLASS 10: Remove the saved copy from React state.
    setCheckpoint(null);
    // CLASS 10: Unmount the old chapter so Chapter 1 starts fresh.
    setHasStarted(false);
    // CLASS 10: Restore all four original city scores.
    setMeters(startingMeters);
    // CLASS 10: Select the first item in gameChapters.
    setCurrentChapterIndex(0);
    // CLASS 10: Show the Hub with Chapter 1 ready to begin.
    setCurrentScreen("chapterHub");
  }

  // Receive a screen name such as "home", "chapterHub", or "chapter".
  function showScreen(screenName) {
    // Save the new name and make React render the matching screen.
    setCurrentScreen(screenName);
  }

  // Return every possible App-level screen.
  return (
    // A Fragment groups multiple conditional screens without adding a new div.
    <>
      {/* Render the Home screen only when currentScreen equals "home". */}
      {currentScreen === "home" && (
        // game-shell contains the illustration and the menu panel.
        <main className="game-shell">
          {/* Display the existing Suzhou city illustration. */}
          <CityIllustration />

          {/* Place the title and menu inside the right-hand panel. */}
          <section className="menu-panel">
            <div className="menu-panel__content">
              {/* Pass the Home screen title and subtitle into Header. */}
              <Header
                title="SUZHOU"
                subtitle="A Narrative Strategy Experience"
              />

              {/* CLASS 10: Completed games open the ending without applying the last policy again. */}
              <Menu
                // CLASS 10: Offer Continue for a live session or a saved game.
                canContinue={hasStarted || Boolean(checkpoint)}
                // CLASS 10: Pass the completion flag so Menu can choose the label.
                isGameComplete={checkpoint?.isGameComplete}
                // CLASS 10: The ternary chooses a click handler. It runs only when clicked.
                onContinue={checkpoint?.isGameComplete ? () => showScreen("ending") : handleOpenChapter}
                startButtonText="New Game"
                aboutButtonText="About"
                // CLASS 10: New Game asks before discarding progress.
                onStartGame={handleNewGame}
                onOpenAbout={() => setIsAboutOpen(true)}
              />

              {/* Show the current class milestone below the menu. */}
              <p className="menu-panel__lesson">
                CLASS 10 · SAVES &amp; ENDINGS
              </p>
            </div>
          </section>
        </main>
      )}

      {/* Render ChapterHub only when currentScreen equals "chapterHub". */}
      {currentScreen === "chapterHub" && (
        /*
          onBack returns to Home.
          onSelectChapter opens or resumes the active chapter.
        */
        <ChapterHub
          onBack={() => showScreen("home")}
          onSelectChapter={handleOpenChapter}
          activeChapterId={currentChapter.id}
          hasStarted={hasStarted}
        />
      )}

      {/* CLASS 9: Keep the current chapter mounted while visiting Home or the Hub. */}
      {/* A reload restores the checkpoint instead of the current dialogue line. */}
      {hasStarted && (
        <div hidden={currentScreen !== "chapter"}>
          {/* CLASS 9: A new key resets local chapter state, while App keeps the meters. */}
          <ChapterScreen
            key={currentChapter.id}
            chapter={currentChapter}
            meters={meters}
            onApplyPolicy={handleApplyPolicy}
            onRestoreMeters={setMeters}
            nextChapter={nextChapter}
            // CLASS 10: Continue saves the next chapter with the updated scores.
            onNextChapter={handleNextChapter}
            // CLASS 10: Pass the finish handler down to the final result button.
            onEnding={handleFinishGame}
            onBack={() => showScreen("chapterHub")}
          />
        </div>
      )}

      {/* CLASS 10: Only show the epilogue when App selects the ending screen. */}
      {currentScreen === "ending" && (
        // CLASS 10: Use the final scores and the active chapter’s background.
        <EndingScreen meters={meters} background={currentChapter.resultBackground}
          // CLASS 10: Replay resets progress. Home keeps the saved ending.
          onReplay={handleNewGame} onHome={() => showScreen("home")} />
      )}

      {/* Render AboutModal only while isAboutOpen is true. */}
      {isAboutOpen && (
        /*
          Pass modal content as props.
          onClose changes isAboutOpen back to false.
        */
        <AboutModal
          title="About Suzhou 2035"
          description="Suzhou 2035 is an interactive narrative strategy game. Players return to Suzhou in the year 2035 as a young urban planning advisor. Throughout the game, players will balance economic growth, environmental protection, cultural heritage, tourism, and technological innovation. Every decision changes the future of the city."
          onClose={() => setIsAboutOpen(false)}
        />
      )}
    </>
  );
}

// Export App so main.jsx can render it as the top-level component.
export default App;
