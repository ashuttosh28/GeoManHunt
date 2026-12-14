import { geoDistance } from "d3-geo";
import { feature } from "topojson-client";
import isoCountries from "i18n-iso-countries";
import world from "world-atlas/countries-50m.json";
import KDBush from "kdbush";

const EARTH_RADIUS = 6371;
const RAD = Math.PI / 180;

const features = feature(
  world,
  world.objects.countries
).features;

const borderCache = new Map();
const distanceCache = new Map();

function normalizeId(id) {
  return id === "XKX" ? "UNK" : id;
}

function getCountryCode(country) {
  return country.properties.name === "Kosovo"
    ? "UNK"
    : isoCountries.numericToAlpha3(country.id);
}

// Prepare country borders once.
for (const country of features) {
  const code = getCountryCode(country);

  if (!code || !country.geometry) continue;

  const polygons =
    country.geometry.type === "Polygon"
      ? [country.geometry.coordinates]
      : country.geometry.coordinates;

  if (!borderCache.has(code)) {
    borderCache.set(code, []);
  }

  for (const polygon of polygons) {
    for (const ring of polygon) {
      borderCache.get(code).push(...ring);
    }
  }
}

const spatialCache = new Map();

function getSpatialIndex(id) {
  if (spatialCache.has(id)) {
    return spatialCache.get(id);
  }

  const points = borderCache.get(id);

  if (!points?.length) return null;

  // Duplicate longitude coordinates to handle
  // countries near the international date line.
  const index = new KDBush(points.length * 3);

  for (const [lon, lat] of points) {
    index.add(lon, lat);
    index.add(lon - 360, lat);
    index.add(lon + 360, lat);
  }

  index.finish();

  const result = { points, index };

  spatialCache.set(id, result);

  return result;
}

function calculateBearing(from, to) {
  const lat1 = from[1] * RAD;
  const lat2 = to[1] * RAD;
  const deltaLon = (to[0] - from[0]) * RAD;

  const y =
    Math.sin(deltaLon) * Math.cos(lat2);

  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) *
      Math.cos(lat2) *
      Math.cos(deltaLon);

  return (
    (Math.atan2(y, x) / RAD + 360) % 360
  );
}

function findNearestBorders(selectedId, targetId) {
  const source = getSpatialIndex(selectedId);
  const target = getSpatialIndex(targetId);

  if (!source || !target) return null;

  let bestDistance = Infinity;
  let fromPoint = source.points[0];
  let toPoint = target.points[0];

  // Establish an initial distance.
  bestDistance = geoDistance(
    fromPoint,
    toPoint
  );

  for (const point of source.points) {
    const [lon, lat] = point;

    // Only search within the current best distance.
    const latRange = bestDistance / RAD;

    const maxLatitude = Math.min(
      90,
      Math.abs(lat) + latRange
    );

    const cosLat = Math.cos(maxLatitude * RAD);

    const lonRange =
      cosLat < 0.00001
        ? 180
        : Math.min(180, latRange / cosLat);

    const candidates = target.index.range(
      lon - lonRange,
      lat - latRange,
      lon + lonRange,
      lat + latRange
    );

    for (const candidate of candidates) {
      const other =
        target.points[Math.floor(candidate / 3)];

      const distance = geoDistance(point, other);

      if (distance < bestDistance) {
        bestDistance = distance;
        fromPoint = point;
        toPoint = other;
      }

      // Shared border found. Stop immediately.
      if (bestDistance < 0.000001) {
        return {
          distance: 0,
          fromPoint,
          toPoint,
        };
      }
    }
  }

  return {
    distance: bestDistance * EARTH_RADIUS,
    fromPoint,
    toPoint,
  };
}

export function getDistanceAndDirection(
  selected,
  target
) {
  const selectedId = normalizeId(selected.id);
  const targetId = normalizeId(target.id);

  const cacheKey = `${selectedId}-${targetId}`;

  if (distanceCache.has(cacheKey)) {
    return distanceCache.get(cacheKey);
  }

  const nearest = findNearestBorders(
    selectedId,
    targetId
  );

  const hasBorders = nearest !== null;

  const rawDistance = hasBorders
    ? nearest.distance
    : geoDistance(
        selected.coordinates,
        target.coordinates
      ) * EARTH_RADIUS;

  const bordering =
    hasBorders && rawDistance < 0.01;

  const distance = bordering
    ? 0
    : Math.max(1, Math.round(rawDistance));

  const from =
    bordering || !hasBorders
      ? selected.coordinates
      : nearest.fromPoint;

  const to =
    bordering || !hasBorders
      ? target.coordinates
      : nearest.toPoint;

  const bearing = calculateBearing(from, to);

  const directions = [
    "North",
    "Northeast",
    "East",
    "Southeast",
    "South",
    "Southwest",
    "West",
    "Northwest",
  ];

  const arrows = [
    "↑", "↗", "→", "↘",
    "↓", "↙", "←", "↖",
  ];

  const index = Math.round(bearing / 45) % 8;

  const proximity =
    bordering ? "Neighbouring Country" :
    distance < 500 ? "Very Hot" :
    distance < 1500 ? "Hot" :
    distance < 3000 ? "Warm" :
    distance < 6000 ? "Cold" :
    "Freezing";

  const result = {
    distance,
    bearing,
    direction: directions[index],
    arrow: arrows[index],
    proximity,
    distanceType: hasBorders ? "border" : "centre",
  };

  distanceCache.set(cacheKey, result);

  return result;
}