"use client";

import { motion } from "framer-motion";
import { Terminal, Cpu, Zap } from "lucide-react";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-6 pt-24 text-center">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-white/5 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] h-[400px] w-[400px] rounded-full bg-zinc-800/20 blur-[100px]" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="z-10 flex flex-col items-center max-w-4xl"
      >
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-zinc-300 backdrop-blur-md">
          <Terminal size={14} />
          <span>v2.0 is now live</span>
        </div>

        <h1 className="text-5xl font-bold tracking-tighter text-white sm:text-7xl md:text-8xl leading-[1.1]">
          The <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-200 to-zinc-500">Vibe Coding</span> Platform
        </h1>
        
        <p className="mt-6 max-w-2xl text-lg text-zinc-400 sm:text-xl">
          Bring Your Own Key. Build Anything. No Restrictions.
          <br className="hidden sm:block" />
          A 100% free, secure, and open-source playground for your imagination.
        </p>

        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <Link
            href="#"
            className="group relative inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-8 font-medium text-black transition-all hover:bg-zinc-200"
          >
            <Zap size={18} className="transition-transform group-hover:scale-110" />
            Start Building
          </Link>
          <Link
            href="https://github.com"
            target="_blank"
            className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-zinc-800 bg-black px-8 font-medium text-white transition-all hover:bg-zinc-900 hover:border-zinc-700"
          >
            <Cpu size={18} />
            View Source
          </Link>
        </div>
      </motion.div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
    </section>
  );
}
