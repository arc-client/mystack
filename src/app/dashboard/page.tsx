"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Settings, FolderCode, ArrowRight } from "lucide-react";

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                <p className="mt-2 text-zinc-400">Welcome to MyStack. What would you like to do?</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Link
                        href="/dashboard/workspace"
                        className="group flex h-48 flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-800 p-6 transition-all hover:border-white/20 hover:from-zinc-800 hover:to-zinc-700"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10 group-hover:bg-white/20">
                            <Sparkles className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">New Project</h3>
                            <p className="mt-1 text-sm text-zinc-400">Generate a new project with AI</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                    </Link>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Link
                        href="/dashboard/projects"
                        className="group flex h-48 flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-800 p-6 transition-all hover:border-white/20 hover:from-zinc-800 hover:to-zinc-700"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10 group-hover:bg-white/20">
                            <FolderCode className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">My Projects</h3>
                            <p className="mt-1 text-sm text-zinc-400">View and manage your saved projects</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                    </Link>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Link
                        href="/dashboard/settings"
                        className="group flex h-48 flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-800 p-6 transition-all hover:border-white/20 hover:from-zinc-800 hover:to-zinc-700"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10 group-hover:bg-white/20">
                            <Settings className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">Settings</h3>
                            <p className="mt-1 text-sm text-zinc-400">Manage your API key and preferences</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                    </Link>
                </motion.div>
            </div>
        </div>
    );
}
