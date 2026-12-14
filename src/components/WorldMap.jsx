import { useEffect, useMemo, useRef, useState } from "react";
import Globe from "react-globe.gl";
import { feature } from "topojson-client";
import { MeshPhongMaterial } from "three";
import isoCountries from "i18n-iso-countries";
import world from "world-atlas/countries-110m.json";

const PALETTE = [
  "#B9DFAD",
  "#F4B6C2",
  "#FFD978",
  "#C7B8EA",
  "#F5B98A",
  "#82C9C3",
  "#F3E8B3",
  "#F29B9B",
];

export default function WorldMap({
  visitedCountries = [],
  onCountrySelect,
}) {
  const globeRef = useRef(null);
  const containerRef = useRef(null);

  const [width, setWidth] = useState(800);
  const [hoveredCountry, setHoveredCountry] = useState(null);
  const [autoRotate, setAutoRotate] = useState(false);

  const height = 600;

  const countries = useMemo(() => {
    return feature(world, world.objects.countries)
      .features
      .filter((country) => country.properties.name !== "Antarctica")
      .map((country, index) => ({
        ...country,
        countryCode:
          country.properties.name === "Kosovo"
            ? "UNK"
            : isoCountries.numericToAlpha3(
                String(country.id || "").padStart(3, "0")
              ),
        color: PALETTE[index % PALETTE.length],
      }));
  }, []);

  const visited = useMemo(
    () =>
      new Set(
        visitedCountries.map((country) =>
          typeof country === "string" ? country : country.id
        )
      ),
    [visitedCountries]
  );

  const globeMaterial = useMemo(
    () =>
      new MeshPhongMaterial({
        color: "#A8D8EA",
        shininess: 12,
      }),
    []
  );

  // Responsive globe dimensions
  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(1, Math.floor(entry.contentRect.width)));
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => globeMaterial.dispose();
  }, [globeMaterial]);

  function configureGlobe() {
    const globe = globeRef.current;

    if (!globe) return;

    const controls = globe.controls();

    controls.enableDamping = true;
    controls.dampingFactor = 0.08;

    controls.enablePan = false;
    controls.enableZoom = true;

    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.8;

    controls.minDistance = 115;
    controls.maxDistance = 650;

    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.45;

    globe.pointOfView(
      {
        lat: 20,
        lng: 10,
        altitude: 1.2,
      },
      0
    );

    globe.renderer().setPixelRatio(1);
  }

  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = autoRotate;
    }
  }, [autoRotate]);

  function stopRotation() {
    setAutoRotate(false);

    if (globeRef.current) {
      globeRef.current.controls().autoRotate = false;
    }
  }

  function zoom(direction) {
    const globe = globeRef.current;

    if (!globe) return;

    stopRotation();

    const position = globe.pointOfView();

    globe.pointOfView(
      {
        ...position,
        altitude: Math.min(
          4.5,
          Math.max(
            0.15,
            position.altitude * (direction === "in" ? 0.7 : 1.4)
          )
        ),
      },
      350
    );
  }

  function resetGlobe() {
    stopRotation();

    globeRef.current?.pointOfView(
      {
        lat: 20,
        lng: 10,
        altitude: 1.2,
      },
      700
    );
  }

  function selectCountry(country, event, coordinates) {
    if (!country.countryCode) return;

    stopRotation();

    const clickedCoordinates = coordinates
      ? [coordinates.lng, coordinates.lat]
      : undefined;

    onCountrySelect?.(
      country.countryCode,
      clickedCoordinates
    );
  }

  return (
    <div className="w-full min-w-0 overflow-hidden border-[3px] border-black rounded-md shadow-[6px_6px_0px_black]">

      {/* Header */}

      <div className="bg-[#FFD43B] border-b-[3px] border-black p-3 flex flex-wrap justify-between items-center gap-2">

        <h2 className="font-black">
          🌍 GLOBAL TRACKING SYSTEM
        </h2>

        <span className="text-xs font-black">
          ● SATELLITE ONLINE
        </span>

      </div>

      {/* Globe */}

      <div
        ref={containerRef}
        onPointerDown={stopRotation}
        onWheel={stopRotation}
        className="relative w-full overflow-hidden bg-[#FFF3D6]"
        style={{ height }}
      >

        <Globe
          ref={globeRef}
          width={width}
          height={height}

          backgroundColor="#FFF3D6"
          globeMaterial={globeMaterial}

          showAtmosphere={false}
          atmosphereColor="#A8D8EA"
          atmosphereAltitude={0.12}

          animateIn={false}

          polygonsData={countries}

          polygonCapColor={(country) =>
            hoveredCountry === country
              ? "#FF6961"
              : visited.has(country.countryCode)
              ? "#65C466"
              : country.color
          }

          polygonSideColor={() => "#171717"}

          polygonStrokeColor={() => "#292929"}

          polygonAltitude={0.005}

          polygonsTransitionDuration={0}
          polygonCapCurvatureResolution={5}

          polygonLabel={(country) =>
            country.properties.name
          }

          onPolygonHover={setHoveredCountry}

          onPolygonClick={selectCountry}

          onGlobeReady={configureGlobe}
        />

        {/* Country indicator */}

        <div className="absolute top-3 left-3 pointer-events-none bg-white border-2 border-black px-3 py-2 shadow-[3px_3px_0px_black]">

          <p className="text-[10px] font-black">
            CURRENT TARGET
          </p>

          <p className="font-black text-sm">
            {hoveredCountry
              ? hoveredCountry.properties.name
              : "SELECT A COUNTRY"}
          </p>

        </div>

        {/* Globe controls */}

        <div className="absolute right-3 top-3 flex flex-col gap-2">

          <button
            onClick={() => zoom("in")}
            title="Zoom in"
            className="w-10 h-10 bg-[#FFD43B] font-black text-xl"
          >
            +
          </button>

          <button
            onClick={() => zoom("out")}
            title="Zoom out"
            className="w-10 h-10 bg-[#FFD43B] font-black text-xl"
          >
            −
          </button>

          <button
            onClick={resetGlobe}
            title="Reset globe"
            className="w-10 h-10 bg-white font-black text-xl"
          >
            ↻
          </button>

          <button
            onClick={() => setAutoRotate((value) => !value)}
            title="Toggle automatic rotation"
            className="w-10 h-10 bg-[#B9DFAD] font-black"
          >
            {autoRotate ? "Ⅱ" : "▶"}
          </button>

        </div>

        <div className="absolute bottom-3 left-3 pointer-events-none bg-[#FFD43B] border-2 border-black px-3 py-2">

          <p className="text-xs font-black">
            🌐 PLANET EARTH
          </p>

          <p className="text-[10px] font-bold">
            YOUR ONLY GEOGRAPHICAL RESPONSIBILITY.
          </p>

        </div>

      </div>

      {/* Footer */}

      <div className="bg-[#FFD43B] border-t-[3px] border-black p-3 text-center">

        <p className="text-xs font-black">
          DRAG TO ROTATE • SCROLL TO ZOOM • CLICK TO GUESS
        </p>

        <p className="text-xs font-bold mt-1">
          WE EVEN MADE THE EARTH ROTATABLE.
          WHAT'S YOUR EXCUSE NOW?
        </p>

      </div>

    </div>
  );
}