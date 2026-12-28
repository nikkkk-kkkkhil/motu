import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FxProvider } from "@/fx/FxProvider";
import { type SceneId } from "@/data/content";
import { music } from "@/lib/musicEngine";
import { OpeningScene } from "@/scenes/OpeningScene";
import { CelebrationScene } from "@/scenes/CelebrationScene";
import { LoveLetterScene } from "@/scenes/LoveLetterScene";
import { FirstMeetingScene } from "@/scenes/FirstMeetingScene";
import { FinalHugScene } from "@/scenes/FinalHugScene";
import { MusicPlayer } from "@/components/MusicPlayer";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { FloatingHeartButton } from "@/components/FloatingHeartButton";
import { HeartCursor } from "@/components/HeartCursor";
import { Footer } from "@/components/Footer";

function Experience() {
  const [scene, setScene] = useState<SceneId>("opening");
  // bumping `run` remounts every scene so a replay starts completely fresh
  const [run, setRun] = useState(0);

  // The YES click is the user gesture that unlocks audio — music starts here.
  const handleYes = useCallback(() => {
    music.start();
    setScene("celebration");
  }, []);

  const handleReplay = useCallback(() => {
    music.stop();
    setRun((r) => r + 1);
    setScene("opening");
  }, []);

  const tone = scene === "meeting" || scene === "final" ? "dark" : "light";

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#f9d5e8]">
      <AnimatePresence mode="wait">
        <motion.main
          key={`${run}-${scene}`}
          className="absolute inset-0 z-10"
          initial={{ opacity: 0, scale: 1.025 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.985 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          {scene === "opening" && <OpeningScene onYes={handleYes} />}
          {scene === "celebration" && <CelebrationScene onContinue={() => setScene("letter")} />}
          {scene === "letter" && <LoveLetterScene onContinue={() => setScene("meeting")} />}
          {scene === "meeting" && <FirstMeetingScene onContinue={() => setScene("final")} />}
          {scene === "final" && <FinalHugScene onReplay={handleReplay} />}
        </motion.main>
      </AnimatePresence>

      <ProgressIndicator scene={scene} tone={tone} />
      <MusicPlayer tone={tone} />
      <FloatingHeartButton visible={scene !== "opening"} />
      <Footer tone={tone} />
      <HeartCursor />
    </div>
  );
}

export default function App() {
  return (
    <FxProvider>
      <Experience />
    </FxProvider>
  );
}
