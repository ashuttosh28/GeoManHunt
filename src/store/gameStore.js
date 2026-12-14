import { create } from "zustand";
import { generateMission } from "../engine/missionGenerator";
import { sounds } from "../utils/soundEffects";
import { getDistanceAndDirection } from "../utils/geography";
import countries from "../data/countries.json";
import {
  wrongTaunts,
  correctTaunts,
  randomTaunt,
} from "../data/taunts";

const useGameStore = create((set, get) => ({
  mission: null,
  currentStop: 0,
  coins: 1000,
  lives: 3,
  revealedClues: 1,
  visitedCountries: [],
  status: "idle",
  feedback: null,
  feedbackId: 0,

  startGame: () => {
    sounds.start();

    set({
      mission: generateMission(5),
      currentStop: 0,
      coins: 1000,
      lives: 3,
      revealedClues: 1,
      visitedCountries: [],
      status: "playing",
      feedback: null,
      feedbackId: 0,
    });
  },

  revealClue: () => {
  const { coins, revealedClues, status } = get();

  if (
    status !== "playing" ||
    coins < 300 ||
    revealedClues >= 3
  ) return;

  sounds.clue();

  set({
    coins: coins - 300,
    revealedClues: revealedClues + 1,
  });
},

  guessCountry: (countryId, clickedCoordinates) => {
    const {
      mission,
      currentStop,
      coins,
      lives,
      visitedCountries,
      status,
      feedbackId,
    } = get();

    if (!mission || status !== "playing") return;

    const target = mission.route[currentStop];

    const selected = countries.find(
      (country) => country.id === countryId
    );

    if (!selected) return;

    if (countryId === target.id) {
      const nextStop = currentStop + 1;
      const completed = nextStop === mission.route.length;

      completed ? sounds.victory() : sounds.correct();

      set({
        currentStop: nextStop,
        coins: coins + 200,
        revealedClues: 1,
        visitedCountries: [...visitedCountries, target],
        status: completed ? "won" : "playing",
        feedbackId: feedbackId + 1,

        feedback: {
          type: "correct",
          countryId,
          title: "Suspect Located!",
          message: `Evidence discovered in ${target.name}!`,
          reward: 200,
        },
      });
    } else {
      const remainingLives = lives - 1;

      console.time("Distance calculation");

const geography = getDistanceAndDirection(
  selected,
  target
);

console.timeEnd("Distance calculation");
      remainingLives === 0
        ? sounds.defeat()
        : sounds.wrong();

      set({
        lives: remainingLives,
        status: remainingLives === 0 ? "lost" : "playing",
        feedbackId: feedbackId + 1,

        feedback: {
          type: "wrong",
          countryId,
          title: "False Lead!",
          message: `No trace of the fugitive in ${selected.name}.`,
          taunt: randomTaunt(wrongTaunts),
          showDirection: true,
          ...geography,
        },
      });
    }
  },
}));




export default useGameStore;