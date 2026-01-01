"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Key, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function OnboardingPage() {
    const { user } = useAuth();
    const [apiKey, setApiKey] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !apiKey) return;

        setIsLoading(true);
        try {
            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                geminiApiKey: apiKey
            });
            router.push("/dashboard");
        } catch (error) {
            console.error("Error saving API key", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-black px-4">
            <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 p-8 backdrop-blur-xl"
            >
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
                        <Key className="h-7 w-7 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">One Last Thing</h1>
                    <p className="mt-2 text-zinc-400">
                        To use MyStack, you need to provide your own Google Gemini API Key.
                    </p>
                </div>

                <form onSubmit={handleSave} className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="apiKey" className="text-sm font-medium text-white">Google Gemini API Key</label>
                        <input
                            id="apiKey"
                            type="password"
                            required
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-black/50 px-4 py-3 text-white placeholder-zinc-600 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
                            placeholder="AIza..."
                        />
                        <p className="text-xs text-zinc-500">
                            Don't have one? <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-white hover:underline">Get a free key from Google AI Studio</a>.
                        </p>
                    </div>

                    <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
                        <div className="flex items-start gap-3">
                            <ShieldCheck className="h-5 w-5 shrink-0 text-blue-400" />
                            <p className="text-sm text-blue-200">
                                Your key is stored securely and used only for your requests. We never share it.
                            </p>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || !apiKey}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-white py-3 font-medium text-black transition-colors hover:bg-zinc-200 disabled:opacity-50"
                    >
                        {isLoading ? "Saving..." : "Save & Continue"}
                        {!isLoading && <ArrowRight className="h-4 w-4" />}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <Link href="/dashboard" className="text-sm text-zinc-500 hover:text-white">
                        Skip for now (I'll add it later)
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
