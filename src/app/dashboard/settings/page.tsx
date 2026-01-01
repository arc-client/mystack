"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { Eye, EyeOff, Save, Check } from "lucide-react";
import { motion } from "framer-motion";

export default function SettingsPage() {
    const { user } = useAuth();
    const [apiKey, setApiKey] = useState("");
    const [isVisible, setIsVisible] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            const fetchKey = async () => {
                const docRef = doc(db, "users", user.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setApiKey(docSnap.data().geminiApiKey || "");
                }
                setLoading(false);
            };
            fetchKey();
        }
    }, [user]);

    const saveKey = async () => {
        if (!user) return;

        await updateDoc(doc(db, "users", user.uid), {
            geminiApiKey: apiKey
        });
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Settings</h1>
                <p className="mt-2 text-zinc-400">Manage your Google Gemini API Key.</p>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/50"
            >
                <div className="border-b border-white/10 px-6 py-4">
                    <h3 className="font-semibold text-white">Google Gemini API Key</h3>
                    <p className="text-sm text-zinc-500">Provide your own key to power the platform.</p>
                </div>

                <div className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1">
                            <input
                                type={isVisible ? "text" : "password"}
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="AIza..."
                                className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 font-mono text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
                            />
                            <button
                                onClick={() => setIsVisible(!isVisible)}
                                className="absolute right-3 top-3 text-zinc-500 hover:text-white"
                            >
                                {isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>

                        <button
                            onClick={saveKey}
                            className="flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
                        >
                            {isSaved ? <Check size={16} /> : <Save size={16} />}
                            {isSaved ? "Saved" : "Save Key"}
                        </button>
                    </div>
                    <p className="mt-4 text-xs text-zinc-500">
                        You can get a free key from <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-white hover:underline">Google AI Studio</a>.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
