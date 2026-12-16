"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Subtle entrance used sparingly on the homepage (hero + a few sections). Respects reduced motion via CSS media defaults in framer-motion. */
export default function Reveal({ children, delay = 0, className }) {
  return (
    <motion.div
      className={cn("min-w-0", className)}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
