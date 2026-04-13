"use client";

import { motion } from "framer-motion";

export default function BackgroundBlobs() {
  return (
    <>
      {/* Blue Blob */}
      <motion.div
        className="absolute w-[500px] h-[500px] bg-blue-400 rounded-full opacity-70 pointer-events-none"
        animate={{ x: [0, 20, -20, 0], y: [0, -20, 20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        style={{ top: "-100px", left: "-100px" }}
      />

      {/* Purple Blob */}
      <motion.div
        className="absolute w-[500px] h-[500px] bg-purple-400 rounded-full opacity-70 pointer-events-none"
        animate={{ x: [0, -30, 30, 0], y: [0, 20, -20, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        style={{ bottom: "-120px", right: "-120px" }}
      />
    </>
  );
}