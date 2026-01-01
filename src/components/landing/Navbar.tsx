"use client";

import { useAuth } from "@/context/AuthContext";
import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
    const { user, loading } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
                <div className="flex items-center gap-8">
                    <Link href="/" className="text-xl font-bold tracking-tight text-white hover:opacity-80 transition-opacity">
                        MyStack
                    </Link>
                    <div className="hidden md:flex md:items-center md:gap-6">
                        <Link href="#features" className="text-sm font-medium text-zinc-400 transition-colors hover:text-white">
                            Features
                        </Link>
                        <Link href="https://github.com" target="_blank" className="text-sm font-medium text-zinc-400 transition-colors hover:text-white">
                            Open Source
                        </Link>
                    </div>
                </div>

                <div className="hidden md:flex md:items-center md:gap-4">
                    {loading ? (
                        <div className="h-9 w-24 rounded-lg bg-zinc-900 animate-pulse" />
                    ) : user ? (
                        <Link
                            href="/dashboard"
                            className="inline-flex h-9 items-center justify-center rounded-lg bg-white px-4 text-sm font-medium text-black transition-all hover:bg-zinc-200"
                        >
                            Dashboard
                        </Link>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/login"
                                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-white/10 px-4 text-sm font-medium text-white transition-all hover:bg-white/20"
                            >
                                Get Started
                                <ArrowRight size={14} />
                            </Link>
                        </>
                    )}
                </div>

                <button
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-white md:hidden hover:bg-white/5"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-b border-white/5 bg-black md:hidden"
                    >
                        <div className="space-y-1 px-6 py-4">
                            <Link href="#features" className="block py-2 text-base font-medium text-zinc-400 hover:text-white" onClick={() => setIsOpen(false)}>
                                Features
                            </Link>
                            <Link href="https://github.com" target="_blank" className="block py-2 text-base font-medium text-zinc-400 hover:text-white" onClick={() => setIsOpen(false)}>
                                Open Source
                            </Link>
                            <div className="my-4 h-px bg-white/5" />
                            {user ? (
                                <Link href="/dashboard" className="block py-2 text-base font-medium text-white" onClick={() => setIsOpen(false)}>
                                    Go to Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link href="/login" className="block py-2 text-base font-medium text-zinc-400 hover:text-white" onClick={() => setIsOpen(false)}>
                                        Sign In
                                    </Link>
                                    <Link href="/login" className="block py-2 text-base font-bold text-white hover:text-zinc-200" onClick={() => setIsOpen(false)}>
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
