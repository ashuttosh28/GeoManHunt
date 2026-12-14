import { motion } from "motion/react";
import {
  CheckCircle,
  XCircle,
  ArrowRight,
} from "lucide-react";

import countries from "../data/countries.json";

export default function FeedbackModal({
  feedback,
  lives,
  onContinue,
}) {
  if (!feedback) return null;

  const correct = feedback.type === "correct";

  const selectedCountry = countries.find(
    (country) => country.id === feedback.countryId
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">

      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200 }}
        className={`w-full max-w-lg rounded-2xl border-2 p-8 text-center bg-slate-900 ${
          correct ? "border-green-500" : "border-red-500"
        }`}
      >
        {correct ? (
          <CheckCircle
            size={70}
            className="mx-auto text-green-400"
          />
        ) : (
          <motion.div
            animate={{ x: [0, -12, 12, -8, 8, 0] }}
            transition={{ duration: 0.4 }}
          >
            <XCircle
              size={70}
              className="mx-auto text-red-400"
            />
          </motion.div>
        )}

        <h1
          className={`text-4xl font-bold mt-5 ${
            correct ? "text-green-400" : "text-red-400"
          }`}
        >
          {correct ? "Suspect Located!" : "False Lead!"}
        </h1>

        <div className="text-6xl mt-5">
          {selectedCountry?.flag || "🌍"}
        </div>

        <h2 className="text-2xl font-bold mt-3">
          {selectedCountry?.name || "Unknown destination"}
        </h2>

        <p className="text-gray-400 mt-4 leading-relaxed">
          {correct
            ? `You discovered evidence of the fugitive in ${feedback.capital}. Your investigation is progressing!`
            : "Local authorities found no trace of the fugitive. You've lost valuable time. Review your clues carefully."}
        </p>

        <div className="bg-slate-800 rounded-xl p-4 mt-6">
          {correct ? (
            <p className="text-yellow-400 text-xl font-bold">
              +200 Coins
            </p>
          ) : (
            <>
              <p className="text-red-400 font-bold">
                -1 Life
              </p>

              <p className="text-2xl mt-2">
                {"❤️".repeat(lives)}
                {"🖤".repeat(3 - lives)}
              </p>
            </>
          )}
        </div>

        <button
          onClick={onContinue}
          className={`mt-6 w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 ${
            correct
              ? "bg-green-500 hover:bg-green-400"
              : "bg-red-500 hover:bg-red-400"
          }`}
        >
          {correct
            ? "Continue Investigation"
            : lives === 0
            ? "View Results"
            : "Try Again"}

          <ArrowRight size={20} />
        </button>

      </motion.div>
    </div>
  );
}