import countries from "../data/countries.json";
import countryClues from "../data/countryClues.json";

export function generateMission(totalStops = 5) {
  const availableCountries = countries
    .map((country) => ({
      ...country,
      clues:
        countryClues[country.id] ||
        (country.id === "XKX"
          ? countryClues.UNK
          : null),
    }))
    .filter(
      (country) =>
        country.clues?.hard &&
        country.clues?.medium &&
        country.clues?.easy
    );

  const shuffled = [...availableCountries];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return {
    id: crypto.randomUUID(),
    title: "The Stolen Diamond",
    suspect: "The Fox",
    route: shuffled.slice(0, totalStops),
  };
}