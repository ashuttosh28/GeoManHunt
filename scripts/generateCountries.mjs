import fs from "node:fs";

const response = await fetch(
  "https://raw.githubusercontent.com/mledoze/countries/master/countries.json"
);

if (!response.ok) {
  throw new Error(`Download failed: ${response.status}`);
}

const data = await response.json();

if (!Array.isArray(data)) {
  throw new Error("Invalid country dataset");
}

const countries = data
  .filter((country) =>
  country.unMember === true ||
  ["VAT", "PSE", "TWN", "UNK", "XKX"].includes(country.cca3)
)
  .map((country) => ({
    id: country.cca3,
    numericCode: country.ccn3,
    name: country.name.common,
    capital: country.capital[0],
    continent: country.region,
    subregion: country.subregion,

    currency: Object.values(country.currencies || {})
      .map((c) => c.name)
      .join(", "),

    languages: Object.values(country.languages || {}),
    flag: country.flag,
    coordinates: [
      country.latlng[1],
      country.latlng[0],
    ],

    borders: country.borders || [],
    area: country.area,
    landlocked: country.landlocked,
    independent: country.independent,

    clues: {
      hard: `The suspect was spotted in ${country.subregion || country.region}.`,

      medium: `The local currency is ${
        Object.values(country.currencies || {})[0]?.name ||
        "unknown"
      }.`,

      easy: `The capital city is ${country.capital[0]}.`,
    },
  }));

countries.sort((a, b) => a.name.localeCompare(b.name));

fs.writeFileSync(
  "src/data/countries.json",
  JSON.stringify(countries, null, 2)
);

console.log(
  `Successfully generated ${countries.length} countries.`
);