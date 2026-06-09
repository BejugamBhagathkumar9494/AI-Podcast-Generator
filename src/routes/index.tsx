import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Podcast Generator - Create Your Podcast" },
      { name: "description", content: "Generate podcasts on any topic instantly." },
      { property: "og:title", content: "AI Podcast Generator" },
      { property: "og:description", content: "Generate podcasts on any topic instantly." },
    ],
  }),
  component: Index,
});

function PulsingDots() {
  return (
    <div className="flex items-center justify-center gap-2">
      <div
        className="h-3 w-3 rounded-full bg-primary animate-pulse-dot"
        style={{ animationDelay: "0s" }}
      />
      <div
        className="h-3 w-3 rounded-full bg-primary animate-pulse-dot-delay-1"
        style={{ animationDelay: "0.2s" }}
      />
      <div
        className="h-3 w-3 rounded-full bg-primary animate-pulse-dot-delay-2"
        style={{ animationDelay: "0.4s" }}
      />
    </div>
  );
}

function AudioWaveBars() {
  return (
    <div className="flex items-end justify-center gap-1 h-12">
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1.5 rounded-full bg-mint"
          animate={{
            height: [8, 32 + Math.random() * 16, 8],
          }}
          transition={{
            duration: 0.8 + Math.random() * 0.4,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
            delay: i * 0.1,
          }}
          style={{ height: 8 }}
        />
      ))}
    </div>
  );
}

const WEBHOOK_URL =
  "https://bhagathkumar9494.app.n8n.cloud/webhook-test/76581cf8-ab5a-498f-8c99-efccd6b67520";

function Index() {
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return;
    setStatus("loading");
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: topic }),
      });
      if (!res.ok) throw new Error("Request failed");
      const blob = await res.blob();
      if (!blob || blob.size === 0) throw new Error("Empty audio response");
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setStatus("done");
      setTopic("");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }, [topic, audioUrl]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        handleGenerate();
      }
    },
    [handleGenerate]
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-lg"
      >
        {/* Header */}
        <div className="mb-8 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="mb-4 inline-flex items-center justify-center rounded-full bg-soft-pink/60 p-4"
          >
            <span className="text-4xl" role="img" aria-label="microphone">
              🎙️
            </span>
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            AI Podcast Generator
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Create a podcast on any topic in seconds
          </p>
        </div>

        {/* Input + Button Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="rounded-3xl bg-card p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-border sm:p-8"
        >
          <label
            htmlFor="topic-input"
            className="mb-2 block text-sm font-semibold text-foreground"
          >
            What should we talk about?
          </label>
          <div className="relative">
            <input
              id="topic-input"
              type="text"
              placeholder="Type podcast topic here..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={status === "loading"}
              className="w-full rounded-2xl border border-input bg-background px-5 py-4 text-base text-foreground placeholder:text-muted-foreground/60 outline-none ring-0 transition-all duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            />
            {topic && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setTopic("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </motion.button>
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerate}
            disabled={status === "loading" || !topic.trim()}
            className="mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-primary px-6 py-4 text-base font-bold text-primary-foreground shadow-[0_4px_14px_rgba(0,0,0,0.1)] transition-all duration-200 hover:bg-peach hover:shadow-[0_6px_20px_rgba(0,0,0,0.12)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary disabled:hover:shadow-[0_4px_14px_rgba(0,0,0,0.1)]"
          >
            <span role="img" aria-label="speaker">
              🔊
            </span>
            Generate Podcast
          </motion.button>
        </motion.div>

        {/* Podcast Player Area */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.4 }}
          className="mt-5 rounded-3xl bg-card p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-border sm:p-8"
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="text-xl" role="img" aria-label="headphones">
              🎧
            </span>
            <h2 className="text-base font-semibold text-foreground">
              Your Podcast
            </h2>
          </div>

          <div className="flex min-h-[160px] items-center justify-center rounded-2xl bg-muted/40">
            <AnimatePresence mode="wait">
              {status === "idle" && (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center"
                >
                  <div className="mb-3 flex justify-center">
                    <div className="flex items-end gap-1.5 opacity-30">
                      {[12, 20, 16, 24, 14, 18, 10].map((h, i) => (
                        <div
                          key={i}
                          className="w-1 rounded-full bg-foreground"
                          style={{ height: `${h}px` }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Podcast will appear here.
                  </p>
                </motion.div>
              )}

              {status === "loading" && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center gap-4"
                >
                  <AudioWaveBars />
                  <p className="text-sm font-medium text-foreground">
                    Creating podcast... please wait!
                  </p>
                </motion.div>
              )}

              {status === "done" && audioUrl && (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex w-full flex-col items-center gap-3 p-4 text-center"
                >
                  <div className="flex items-center justify-center rounded-full bg-soft-pink/60 p-3">
                    <span className="text-2xl" role="img" aria-label="sparkles">
                      ✨
                    </span>
                  </div>
                  <p className="text-base font-semibold text-foreground">
                    Podcast is ready! Click play to listen
                  </p>
                  <audio
                    controls
                    src={audioUrl}
                    className="w-full max-w-sm rounded-xl"
                  >
                    Your browser does not support the audio element.
                  </audio>
                  <button
                    onClick={() => {
                      setStatus("idle");
                      setAudioUrl(null);
                    }}
                    className="mt-1 rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent"
                  >
                    Create another podcast
                  </button>
                </motion.div>
              )}

              {status === "error" && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-3 p-4 text-center"
                >
                  <div className="flex items-center justify-center rounded-full bg-soft-pink/60 p-3">
                    <span className="text-2xl" role="img" aria-label="warning">
                      😿
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    Failed to generate podcast. Please try again.
                  </p>
                  <button
                    onClick={() => setStatus("idle")}
                    className="mt-1 rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent"
                  >
                    Try again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>


        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 text-center text-xs text-muted-foreground"
        >
          Made with{" "}
          <span role="img" aria-label="heart">
            💛
          </span>{" "}
          for podcast lovers
        </motion.p>
      </motion.div>
    </div>
  );
}
