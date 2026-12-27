
import { motion } from "motion/react";

export function SprintCelebrationIllustration() {
  return (
    <div className="relative mx-auto flex h-48 w-full max-w-64 items-center justify-center">
      {/* Soft background glow */}
      <motion.div
        className="absolute size-40 rounded-full bg-brand/10 blur-2xl"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.35, 0.65, 0.35],
        }}
        transition={{
          duration: 3.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Subtle sparkles */}
      <motion.svg
        viewBox="0 0 24 24"
        className="absolute left-10 top-8 size-4 text-amber-400"
        fill="currentColor"
        animate={{
          opacity: [0.4, 1, 0.4],
          scale: [0.8, 1.2, 0.8],
          rotate: [0, 20, 0],
        }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <path d="M12 1.8 14.8 9.2 22.2 12l-7.4 2.8-2.8 7.4-2.8-7.4L1.8 12l7.4-2.8L12 1.8Z" />
      </motion.svg>

      <motion.svg
        viewBox="0 0 24 24"
        className="absolute right-10 top-12 size-3 text-brand/70"
        fill="currentColor"
        animate={{
          opacity: [0.3, 1, 0.3],
          scale: [0.7, 1.3, 0.7],
          rotate: [0, -25, 0],
        }}
        transition={{
          duration: 2.8,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5,
        }}
      >
        <path d="M12 1.8 14.8 9.2 22.2 12l-7.4 2.8-2.8 7.4-2.8-7.4L1.8 12l7.4-2.8L12 1.8Z" />
      </motion.svg>

      <motion.span
        className="absolute left-14 bottom-12 size-1.5 rounded-full bg-brand/50"
        animate={{
          y: [0, -8, 0],
          opacity: [0.3, 0.9, 0.3],
        }}
        transition={{
          duration: 2.2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.span
        className="absolute right-14 bottom-10 size-2 rounded-full bg-amber-300"
        animate={{
          y: [0, 7, 0],
          opacity: [0.4, 1, 0.4],
        }}
        transition={{
          duration: 2.6,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.4,
        }}
      />

      {/* Trophy */}
      <motion.svg
        viewBox="0 0 260 190"
        className="relative z-10 h-full w-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        initial={{ opacity: 0, y: 25, scale: 0.75 }}
        animate={{
          opacity: 1,
          y: [0, -7, 0],
          scale: 1,
          rotate: [0, -1.5, 1.5, 0],
        }}
        transition={{
          opacity: { duration: 0.4 },
          scale: { type: "spring", stiffness: 180, damping: 13 },
          y: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
        }}
        aria-hidden="true"
      >
        {/* Trophy handles */}
        <path
          d="M91 48H73C73 70 83 82 102 84"
          stroke="#D99525"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M169 48H187C187 70 177 82 158 84"
          stroke="#D99525"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M91 48H73C73 70 83 82 102 84"
          stroke="#FFD77D"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M169 48H187C187 70 177 82 158 84"
          stroke="#FFD77D"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Trophy body */}
        <path
          d="M91 30H169L162 82C160 99 148 110 130 110C112 110 100 99 98 82L91 30Z"
          fill="#F6B93B"
          stroke="#D99525"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M99 37H161L155 80C153 94 144 102 130 102C116 102 107 94 105 80L99 37Z"
          fill="#FFD77D"
        />
        <path
          d="M105 45H120"
          stroke="#FFF0C5"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Trophy star */}
        <path
          d="M130 49L136 63L151 65L140 75L143 90L130 82L117 90L120 75L109 65L124 63L130 49Z"
          fill="#FFF4D5"
          stroke="#E8A52C"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Trophy stem and base */}
        <path d="M119 109H141V127H119V109Z" fill="#D99525" />
        <path d="M109 127H151V137H109V127Z" fill="#E6A42E" />
        <path
          d="M98 137H162L169 153H91L98 137Z"
          fill="#8C58C9"
          stroke="#7141AD"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M91 153H169V160H91V153Z" fill="#7041A8" />

        {/* Base star */}
        <path
          d="M130 139L133 145L140 146L135 151L136 157L130 154L124 157L125 151L120 146L127 145L130 139Z"
          fill="#FFD77D"
        />

        {/* Ground shadow */}
        <ellipse
          cx="130"
          cy="169"
          rx="65"
          ry="6"
          fill="#A879EF"
          opacity=".14"
        />
      </motion.svg>

      {/* Success badge */}
      <motion.div
        className="absolute bottom-5 right-10 z-20 flex size-11 items-center justify-center rounded-full border-4 border-surface bg-brand text-white shadow-lg"
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          delay: 0.35,
          type: "spring",
          stiffness: 220,
          damping: 12,
        }}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 12.5L10 17L19 7"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    </div>
  );
}
