import { useState } from "react";
import useGameStore from "../store/gameStore";
import WorldMap from "../components/WorldMap";
import { motion } from "motion/react";
import GameFeedback from "../components/GameFeedback";

const panel =
  "border-[3px] border-black rounded-md shadow-[5px_5px_0px_black]";

const openingTaunts = [
  "Catch me if you can. Emphasis on IF.",
  "Your geography teacher warned me about you.",
  "I have nine lives. You have three. Do the math.",
  "Another detective? Business is booming.",
  "I'll walk instead of running. Seems fair.",
  "Welcome to your internationally televised humiliation.",
  "I've seen smarter navigation from a pigeon.",
  "The entire planet is your open-book exam.",
  "Prepare to lose your geographical dignity.",
  "My escape plan is literally just your skill issue.",
];

const wrongTaunts = [
  "Uganda be kidding me.",
  "Kenya please use your brain?",
  "Norway you thought that was correct.",
  "Oman, this is painful to watch.",
  "Iran out of patience.",
  "I can't Bolivia you clicked that.",
  "You seriously need to Czech yourself.",
  "This is Spain without the S.",
  "Your geography skills are in de-Nile.",
  "You put the L in longitude.",
  "That guess was un-Belize-able.",
  "Your brain has entered airplane mode.",
  "Bro is geographically bankrupt.",
  "Even my litter box has better coordinates.",
  "The map is not a decorative wallpaper.",
  "You have unlimited confidence and limited geography.",
  "Your compass has filed for resignation.",
  "Bro is discovering countries by accident.",
  "Google Maps has requested a restraining order.",
  "You clicked a country. Unfortunately, not THE country.",
  "Earth deserves an apology.",
  "Your detective licence came from a cereal box.",
  "I'm literally a cat. What's your excuse?",
  "Even my whiskers have better GPS.",
  "You've turned a manhunt into a sightseeing tour.",
  "Bro is speedrunning geographical irrelevance.",
  "That guess had absolutely no business being made.",
  "Your last brain cell missed its connecting flight.",
  "I could escape on a bicycle at this rate.",
  "The only thing you're catching is embarrassment.",
];

const lastLifeTaunts = [
  "One life left. The suspense is unbearable. For you.",
  "Should I surrender out of secondhand embarrassment?",
  "Your last brain cell is fighting for its life.",
  "One more click until retirement.",
  "This is your final opportunity to disappoint me.",
  "Your detective career is on life support.",
  "I'm preparing your participation certificate.",
  "Don't worry. Failure is also a destination.",
];

const clueTaunts = [
  "300 coins to rent another brain cell.",
  "Skill issue tax successfully collected.",
  "Imagine paying for common sense.",
  "Your wallet is doing all the detective work.",
  "Buying intelligence. Revolutionary strategy.",
  "Bro turned geography into pay-to-win.",
  "Knowledge acquired. Application pending.",
  "Another clue? Should I send you my boarding pass?",
];

const correctTaunts = [
  "Even a broken compass gets lucky.",
  "Rare geographical W.",
  "Wait. You actually got that?",
  "One correct answer and bro thinks he's Sherlock.",
  "Congratulations on identifying a country.",
  "Unexpected brain activity detected.",
  "Don't celebrate. There are more countries.",
  "Suspiciously competent behaviour.",
  "Beginner's luck has entered the chat.",
  "Fine. I'll start walking slightly faster.",
];

const defeatTaunts = [
  "I came. I saw. You clicked wrong.",
  "All roads lead to Rome. Except yours.",
  "You had three lives and zero direction.",
  "The easiest escape of my career.",
  "Your biggest enemy was a stationary map.",
  "I didn't escape. You practically escorted me.",
  "Congratulations on your international humiliation.",
  "You've been permanently demoted to tourist.",
  "Thanks for the free vacation.",
  "The geography department sends its condolences.",
];

const victoryTaunts = [
  "Fine. You're geographically majestic.",
  "Unfortunately, you're actually competent.",
  "I demand a recount.",
  "Your geography teacher can finally retire.",
  "The detective allegations have been confirmed.",
  "You won. I'm still cooler than you.",
  "Enjoy your victory. I'll be back.",
];

function pick(items, seed = 0) {
  return items[Math.abs(seed) % items.length];
}

function getRank(lives, currentStop) {
  if (lives === 1) return "Certified International Clown";
  if (lives === 2) return "Google Maps Intern";
  if (currentStop >= 4) return "Geographical Menace";
  if (currentStop >= 2) return "Suspiciously Competent";
  return "Unverified Detective";
}

function MemeImage({ src, alt, className = "" }) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(event) => {
        event.currentTarget.style.display = "none";
      }}
    />
  );
}

export default function Game() {
  const {
    mission,
    currentStop,
    coins,
    lives,
    revealedClues,
    status,
    startGame,
    revealClue,
    guessCountry,
    visitedCountries,
    feedback,
    feedbackId,
  } = useGameStore();

  const [cluesPurchased, setCluesPurchased] = useState(0);
  const [clueMessage, setClueMessage] = useState("");
  const [seed, setSeed] = useState(0);

  const mistakes = Math.max(0, 3 - lives);

  const aura =
    currentStop * 1500 -
    mistakes * 2500 -
    cluesPurchased * 750;

  const damage = Math.round((mistakes / 3) * 100);

  function handleStart() {
    setCluesPurchased(0);
    setClueMessage("");
    setSeed(Math.floor(Math.random() * 10000));
    startGame();
  }

  function handleReveal() {
    if (revealedClues >= 3 || coins < 300) return;

    revealClue();

    setCluesPurchased((previous) => previous + 1);

    setClueMessage(
      pick(clueTaunts, seed + cluesPurchased)
    );
  }

  function handleGuess(...args) {
    setClueMessage("");
    guessCountry(...args);
  }

  function getDialogue() {
    if (clueMessage) return clueMessage;

    if (feedback?.type === "wrong") {
      if (lives === 1) {
        return pick(lastLifeTaunts, seed + feedbackId);
      }

      if (feedback.distance === 0) {
        return "We share a border and you STILL missed. Incredible.";
      }

      if (feedback.distance > 10000) {
        return "BRO. SAME PLANET. THAT WAS THE ONLY REQUIREMENT.";
      }

      if (feedback.distance > 5000) {
        return "I'm escaping countries, not entire hemispheres.";
      }

      if (feedback.distance < 100) {
        return "So close. Yet so internationally embarrassing.";
      }

      return pick(wrongTaunts, seed + feedbackId);
    }

    if (feedback?.type === "correct") {
      return pick(correctTaunts, seed + feedbackId);
    }

    if (revealedClues >= 3) {
      return "Open-book exam. All the answers. Still struggling?";
    }

    if (coins < 300) {
      return "Financially and geographically lost. Impressive.";
    }

    return pick(openingTaunts, seed);
  }

  // START SCREEN
  if (status === "idle") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">

        <div className={`max-w-xl w-full bg-[#FFFDF4] p-8 text-center ${panel}`}>

          <span className="inline-block bg-[#FF9E9E] border-2 border-black px-4 py-1 font-black">
            INTERNATIONAL SKILL ISSUE
          </span>

          <h1 className="text-5xl md:text-7xl font-black mt-5">
            GEO
            <span className="block text-red-600">
              MANHUNT
            </span>
          </h1>

          <p className="font-bold mt-3">
            ONE CAT. ONE MAP. THREE LIVES.
          </p>

          <MemeImage
            src="/assets/fugitive-cat.png"
            alt="The Meowfather"
            className={`w-48 h-48 object-cover mx-auto mt-6 ${panel}`}
          />

          <h2 className="text-2xl font-black mt-5">
            THE MEOWFATHER
          </h2>

          <p className="italic font-bold mt-2">
            "I'm not running. I'm waiting for you to catch up."
          </p>

          <button
            onClick={handleStart}
            className="mt-7 bg-[#FFD43B] px-8 py-4 font-black text-lg"
          >
            RISK YOUR DIGNITY →
          </button>

          <p className="text-xs font-bold mt-5">
            WARNING: MAY CAUSE GEOGRAPHICAL HUMILIATION
          </p>

        </div>
      </div>
    );
  }

  // RESULT SCREEN
  if (status === "won" || status === "lost") {
    const won = status === "won";

    const missedCountry = mission.route[currentStop];

    return (
      <div className="min-h-screen flex items-center justify-center p-6">

        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`w-full max-w-xl p-7 text-center ${panel}
          ${won ? "bg-[#B9DFAD]" : "bg-[#FF9E9E]"}`}
        >

          <div className="text-5xl mb-3">
            {won ? "🏆" : "💀"}
          </div>

          <h1 className="text-4xl md:text-5xl font-black">
            {won ? "ABSOLUTE CINEMA" : "SKILL ISSUE"}
          </h1>

          <p className="font-black mt-2">
            {won
              ? "THE MEOWFATHER HAS BEEN CAPTURED"
              : "THE MEOWFATHER HAS ESCAPED"}
          </p>

          <MemeImage
            src={
              won
                ? "/assets/aura-cat.gif"
                : "/assets/laughing-cat.gif"
            }
            alt={won ? "Aura cat" : "Laughing cat"}
            className={`w-56 h-44 object-cover mx-auto mt-5 ${panel}`}
          />

          <motion.h2
            animate={{ rotate: [-2, 2, -2] }}
            transition={{ duration: 0.6, repeat: 2 }}
            className="text-3xl font-black mt-5"
          >
            {won ? "+999,999 AURA" : "−999,999 AURA"}
          </motion.h2>

          <p className="font-bold italic text-lg mt-3">
            "{pick(
              won ? victoryTaunts : defeatTaunts,
              seed + feedbackId
            )}"
          </p>

          {!won && missedCountry && (
            <div className={`mt-5 bg-[#FFFDF4] p-4 ${panel}`}>

              <p className="text-sm font-black">
                THE COUNTRY THAT ENDED YOUR CAREER
              </p>

              <h2 className="text-3xl font-black mt-2">
                {missedCountry.name}
              </h2>

              <p className="font-bold mt-1">
                Capital: {missedCountry.capital}
              </p>

              <p className="text-sm italic mt-3">
                It was on the map the entire time.
              </p>

            </div>
          )}

          <div className="grid grid-cols-2 gap-3 mt-5">

            {[
              ["COINS LEFT", coins],
              [
                "COUNTRIES FOUND",
                `${visitedCountries.length}/${mission.route.length}`,
              ],
              ["LIVES LEFT", lives],
              ["CLUES PURCHASED", cluesPurchased],
            ].map(([label, value]) => (
              <div
                key={label}
                className="bg-white border-2 border-black p-3"
              >
                <p className="text-xs font-black">
                  {label}
                </p>

                <p className="text-2xl font-black">
                  {value}
                </p>
              </div>
            ))}

          </div>

          <div className="mt-5 bg-[#FFD43B] border-2 border-black p-3">

            <p className="text-xs font-black">
              ACHIEVEMENT UNLOCKED
            </p>

            <p className="text-xl font-black">
              {won
                ? lives === 3 && cluesPurchased === 0
                  ? "GEOGRAPHICAL FINAL BOSS"
                  : "THE CAT WHISPERER"
                : "PROFESSIONAL TOURIST"}
            </p>

          </div>

          <button
            onClick={handleStart}
            className="mt-6 bg-[#FFD43B] px-6 py-4 font-black"
          >
            {won
              ? "FARM MORE AURA"
              : "EMBARRASS YOURSELF AGAIN"}
          </button>

          <p className="text-xs font-bold mt-4">
            {won
              ? "The Meowfather demands a rematch."
              : "Surely it cannot get any worse. Surely."}
          </p>

        </motion.div>
      </div>
    );
  }

  // MAIN GAMEPLAY
  if (!mission || !mission.route[currentStop]) {
    return null;
  }

  const target = mission.route[currentStop];

  const clues = [
    target.clues.easy,
    target.clues.medium,
    target.clues.hard,
  ];

  return (
    <div className="min-h-screen p-4 md:p-7">

      {/* HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-3">

        <div>
          <p className="text-xs font-black tracking-widest">
            GEOMANHUNT // CLASSIFIED
          </p>

          <h1 className="text-3xl md:text-4xl font-black">
            {mission.title}
          </h1>
        </div>

        <div className="bg-[#FF9E9E] border-2 border-black px-4 py-2 font-black">
          CAT STILL AT LARGE
        </div>

      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">

        <div className={`bg-[#FF9E9E] p-3 ${panel}`}>

          <p className="text-xs font-black">
            REMAINING DIGNITY
          </p>

          <div className="flex gap-2 mt-2">

            {[0, 1, 2].map((index) => (
              <motion.span
                key={index}
                animate={{
                  scale: index < lives ? 1 : 0.8,
                  opacity: index < lives ? 1 : 0.4,
                }}
                className="text-2xl"
              >
                {index < lives ? "❤️" : "🖤"}
              </motion.span>
            ))}

          </div>
        </div>

        <div className={`bg-[#FFD43B] p-3 ${panel}`}>

          <p className="text-xs font-black">
            BRAIN CELL BUDGET
          </p>

          <motion.p
            key={coins}
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            className="text-2xl font-black mt-1"
          >
            🪙 {coins}
          </motion.p>

        </div>

        <div className={`bg-[#B9DFAD] p-3 ${panel}`}>

          <p className="text-xs font-black">
            INVESTIGATION
          </p>

          <p className="text-2xl font-black mt-1">
            {currentStop}/{mission.route.length}
          </p>

        </div>

        <div className={`bg-[#C7B8EA] p-3 ${panel}`}>

          <p className="text-xs font-black">
            AURA BALANCE
          </p>

          <motion.p
            key={aura}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className={`text-2xl font-black mt-1 ${
              aura < 0 ? "text-red-700" : "text-green-800"
            }`}
          >
            {aura > 0 ? "+" : ""}
            {aura.toLocaleString()}
          </motion.p>

        </div>

      </div>

      {/* PROGRESS BAR */}

      <div className="h-4 bg-white border-2 border-black mt-5 overflow-hidden">

        <motion.div
          className="h-full bg-green-500"
          animate={{
            width: `${
              (currentStop / mission.route.length) * 100
            }%`,
          }}
          transition={{ duration: 0.4 }}
        />

      </div>

      {/* LAST LIFE WARNING */}

      {lives === 1 && (
        <motion.div
          initial={{ x: -10 }}
          animate={{ x: [-10, 10, -5, 5, 0] }}
          className={`mt-5 bg-[#FF6961] p-3 text-center font-black ${panel}`}
        >
          ⚠ PUBLIC HUMILIATION IMMINENT — ONE LIFE LEFT
        </motion.div>
      )}

      {/* FUGITIVE AND CLUES */}

      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] items-start gap-5 mt-6">

        {/* FUGITIVE CARD */}

        <div className={`bg-[#FFD978] p-4 ${panel}`}>

          <div className="flex justify-between items-center">

            <h2 className="text-3xl font-black text-red-700">
              WANTED
            </h2>

            <span className="bg-red-600 text-white text-xs font-black px-2 py-1">
              AT LARGE
            </span>

          </div>

          <MemeImage
            src="/assets/fugitive-cat.png"
            alt="The Meowfather mugshot"
            className="w-full h-48 object-cover border-[3px] border-black mt-3"
          />

          <h3 className="text-2xl font-black mt-3">
            THE MEOWFATHER
          </h3>

          <div className="text-sm font-bold mt-2 space-y-2">

  <p>Crime: Stealing diamonds and your dignity.</p>

  <p>Threat level: A cat with better geography than you.</p>

  <p>Remorse: 0%. Disrespect: 100%.</p>

  <p>Escape vehicle: Your incompetence.</p>

  <p>Biggest advantage: You're the detective.</p>

  <p>Natural enemy: A competent player. Still waiting.</p>

  <p>Current activity: Farming aura off your mistakes.</p>

  <p>
    Escape effort: {lives === 1 ? "0%" : lives === 2 ? "2%" : "10%"}
  </p>

  <p>Status: Aggressively unbothered.</p>

</div>
          {/* LIVE TAUNTS */}

          <motion.div
            key={`${feedbackId}-${cluesPurchased}`}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border-2 border-black p-3 mt-4 shadow-[3px_3px_0px_black]"
          >

            <p className="text-xs font-black text-red-700">
              ● LIVE FUGITIVE TRANSMISSION
            </p>

            <p className="font-black italic mt-2">
              "{getDialogue()}"
            </p>

          </motion.div>

          {/* EMOTIONAL DAMAGE */}

          <p className="text-xs font-black mt-5">
            EMOTIONAL DAMAGE: {damage}%
          </p>

          <div className="h-4 bg-white border-2 border-black mt-2">

            <motion.div
              className="h-full bg-red-500"
              animate={{ width: `${damage}%` }}
            />

          </div>

          <div className="mt-4 bg-[#FF9E9E] border-2 border-black p-2">

            <p className="text-xs font-black">
              YOUR CURRENT RANK
            </p>

            <p className="font-black">
              {getRank(lives, currentStop)}
            </p>

          </div>

        </div>

        {/* INTELLIGENCE PANEL */}

        <div className={`bg-[#FFFDF4] p-5 ${panel}`}>

          <div className="flex flex-wrap justify-between items-center gap-2">

            <h2 className="text-2xl font-black">
              🔎 INCOMING INTELLIGENCE
            </h2>

            <span className="bg-[#C7B8EA] border-2 border-black px-3 py-1 text-xs font-black">
              CASE {currentStop + 1}/{mission.route.length}
            </span>

          </div>

          <p className="text-sm italic mt-3">
            Reading the clue before clicking is highly recommended.
          </p>

          {clues.slice(0, revealedClues).map((clue, index) => (

            <motion.div
              key={`${currentStop}-${index}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-[#FFF3D6] border-2 border-black p-4 mt-4"
            >

              <p className="text-xs font-black mb-2">
                {[
                  "CLUE 01 — FREE BRAIN CELL",
                  "CLUE 02 — INTELLIGENCE RENTAL",
                  "CLUE 03 — DESPERATION MODE",
                ][index]}
              </p>

              <p className="font-bold text-lg">
                {clue}
              </p>

            </motion.div>

          ))}

          <button
            onClick={handleReveal}
            disabled={revealedClues >= 3 || coins < 300}
            className="mt-5 bg-[#B9DFAD] px-5 py-3 font-black disabled:opacity-50"
          >
            {revealedClues >= 3
              ? "ALL BRAIN CELLS RENTED"
              : coins < 300
              ? "BROKE AND LOST"
              : "RENT A BRAIN CELL (−300 COINS)"}
          </button>

          {revealedClues >= 3 && (
            <p className="text-red-700 font-black mt-4">
              SHOULD WE JUST SEND YOU HIS LIVE LOCATION?
            </p>
          )}

          {clueMessage && (
            <p className="font-bold italic mt-3">
              −750 AURA: {clueMessage}
            </p>
          )}
             {/* INTERACTIVE GLOBE */}

<div className="mt-5 w-full min-w-0">

  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">

    <h2 className="text-xl font-black">
      WHERE DID THE FUGITIVE GO?
    </h2>

    <span className="text-xs font-black">
      EARTH. NOT THAT COMPLICATED.
    </span>

  </div>

  <WorldMap
    visitedCountries={visitedCountries}
    onCountrySelect={handleGuess}
  />

</div>
          {/* FEEDBACK */}

          {feedback && (
            <div className="mt-6">

              <GameFeedback
                key={feedbackId}
                feedback={feedback}
              />

              <motion.div
                key={`aura-${feedbackId}`}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className={`mt-4 border-2 border-black p-3 font-black text-center ${
                  feedback.type === "wrong"
                    ? "bg-[#FF9E9E]"
                    : "bg-[#B9DFAD]"
                }`}
              >
                {feedback.type === "wrong"
                  ? "−2,500 AURA // INTERNATIONAL L"
                  : "+1,500 AURA // RARE GEOGRAPHICAL W"}
              </motion.div>

            </div>
          )}

        </div>

      </div>

      {/* INTERACTIVE MAP */}

      

      <p className="text-center text-xs font-bold mt-6">
        <footer className="mt-8 pb-5 text-center">

  <p className="text-xs font-bold">
    GEOMANHUNT © THE MEOWFATHER'S INTERNATIONAL HUMILIATION DEPARTMENT
  </p>

  <p className="mt-3 text-sm font-medium">
    Made with ❤️ by{" "}
    <a
      href="http://127.0.0.1:4173/gyaan"
      target="_blank"
      rel="noopener noreferrer"
      className="font-black underline hover:text-red-600 transition-colors"
    >
      Ashutosh
    </a>
  </p>

</footer>
      </p>

    </div>
  );
}