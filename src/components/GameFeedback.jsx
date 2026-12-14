import { motion } from "motion/react";
import {
  CheckCircle,
  XCircle,
  Navigation,
} from "lucide-react";

export default function GameFeedback({ feedback }) {
  if (!feedback) return null;

  const correct = feedback.type === "correct";

  const proximityColors = {
    "Very Hot": "text-red-400",
    Hot: "text-orange-400",
    Warm: "text-yellow-400",
    Cold: "text-blue-400",
    Freezing: "text-cyan-300",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-5 rounded-xl border ${
        correct
          ? "bg-green-500/10 border-green-500"
          : "bg-red-500/10 border-red-500"
      }`}
    >
      <div className="flex items-center gap-4">

        {correct ? (
          <CheckCircle
            size={32}
            className="text-green-400 shrink-0"
          />
        ) : (
          <XCircle
            size={32}
            className="text-red-400 shrink-0"
          />
        )}

        <div className="flex-1">
          <h3
            className={`font-bold text-lg ${
              correct
                ? "text-green-400"
                : "text-red-400"
            }`}
          >
            {feedback.title}
          </h3>

          <p className="text-sm text-gray-300">
            {feedback.message}
          </p>
         {feedback.taunt && (
  <div className="mt-4 flex items-center gap-5">

    {feedback.type === "wrong" && (
      <motion.img
        src="/assets/laughing-cat.gif"
        alt="Laughing cat"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="w-32 h-32 object-cover border-[3px]
        border-black rounded-md shadow-[4px_4px_0px_black]"
      />
    )}

    <p className="text-2xl font-black uppercase italic text-black">
      {feedback.taunt}
    </p>

  </div>
)}
        </div>

        <motion.span
          initial={{ scale: 0.5 }}
          animate={{ scale: [0.5, 1.3, 1] }}
          className={`font-bold whitespace-nowrap ${
            correct
              ? "text-yellow-400"
              : "text-red-400"
          }`}
        >
          {correct ? `+${feedback.reward} Coins` : "-1 Life"}
        </motion.span>
      </div>

      {!correct && feedback.distance != null && (
  <div className="mt-4 pt-4 border-t border-slate-700 flex items-center gap-6">

    {feedback.showDirection && (
      <div className="w-20 h-20 rounded-full border border-slate-600 flex items-center justify-center bg-slate-900">
        <motion.div
          initial={{ rotate: 0 }}
          animate={{ rotate: feedback.bearing }}
          transition={{ duration: 0.6 }}
        >
          <Navigation
            size={40}
            className="text-yellow-400 -rotate-45"
            fill="currentColor"
          />
        </motion.div>
      </div>
    )}

    <div>
      <p className="text-sm text-gray-400">
  {feedback.distanceType === "border"
    ? "Shortest border-to-border distance"
    : "Approximate country-to-country distance"}
</p>

      <p className="text-3xl font-bold text-yellow-400">
        {feedback.distance.toLocaleString()} km
      </p>

      {feedback.showDirection && (
        <p className="mt-1">
          {feedback.arrow} {feedback.direction}
        </p>
      )}

      <p className={`mt-1 font-bold ${
        proximityColors[feedback.proximity]
      }`}>
        {feedback.proximity}
      </p>
    </div>

  </div>
)}
    </motion.div>
  );
}