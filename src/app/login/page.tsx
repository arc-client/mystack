"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Lock, Mail, ArrowRight, Github, Chrome } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [flowState, setFlowState] = useState<"EMAIL" | "PASSWORD_LOGIN" | "PROMPT_CREATE" | "PASSWORD_REGISTER">("EMAIL");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { signInWithGoogle, signInWithGithub } = useAuth();
    const router = useRouter();

    const handleEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email) {
            setFlowState("PASSWORD_LOGIN");
            setError(null);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            // Dynamically import to keep bundle small if needed, or just use global auth
            const { signInWithEmailAndPassword } = await import("firebase/auth");
            const { auth } = await import("@/lib/firebase");

            await signInWithEmailAndPassword(auth, email, password);
            router.push("/onboarding");
        } catch (err: any) {
            console.error("Login error:", err.code);
            if (err.code === "auth/invalid-credential" || err.code === "auth/user-not-found") {
                // Note: Firebase v9+ often returns 'auth/invalid-credential' for both to prevent enumeration.
                // But for this custom flow request, if we strictly want "ask to create", we might rely on the user knowing they don't have an account
                // OR, we try to be helpful. 
                // Since we can't easily distinguish "wrong password" vs "no user" safely,
                // We will just show a generic error, BUT if the user wants to register, we provide a button.
                // HOWEVER, the USER REQUEST specifically said: "when someone try to login with none exist email then it ask u to create a acc"
                // To do this *accurately*, we would need fetchSignInMethodsForEmail.
                checkIfUserExists();
            } else {
                setError("Invalid email or password.");
            }
            setIsLoading(false);
        }
    };

    const checkIfUserExists = async () => {
        try {
            const { fetchSignInMethodsForEmail } = await import("firebase/auth");
            const { auth } = await import("@/lib/firebase");
            const methods = await fetchSignInMethodsForEmail(auth, email);

            if (methods.length === 0) {
                setFlowState("PROMPT_CREATE");
                setError(null);
            } else {
                setError("Incorrect password.");
            }
        } catch (err) {
            // Fallback if enumeration protection is on
            // We'll just ask the user manually via the UI state if they want to create
            setError("Login failed. Check details or create an account.");
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
            const { auth } = await import("@/lib/firebase");
            const { doc, setDoc, getFirestore } = await import("firebase/firestore");

            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Create user doc
            const db = getFirestore();
            await setDoc(doc(db, "users", user.uid), {
                email: user.email,
                createdAt: new Date().toISOString(),
                apiKey: null
            });

            router.push("/onboarding");
        } catch (err: any) {
            setError(err.message);
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-black px-4">
            <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />

            <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 p-8 backdrop-blur-xl"
            >
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-white">
                        {flowState === "PROMPT_CREATE" || flowState === "PASSWORD_REGISTER" ? "Create Account" : "Welcome Back"}
                    </h1>
                    <p className="mt-2 text-zinc-400">
                        {flowState === "PROMPT_CREATE" ? "We couldn't find an account with that email." : "Sign in to continue building"}
                    </p>
                </div>

                {/* EMAIL INPUT STEP */}
                {flowState === "EMAIL" && (
                    <form onSubmit={handleEmailSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="sr-only">Email address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 h-5 w-5 text-zinc-500" />
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    autoFocus
                                    className="w-full rounded-lg border border-white/10 bg-black/50 py-3 pl-10 pr-4 text-white placeholder-zinc-500 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="group flex w-full items-center justify-center gap-2 rounded-lg bg-white py-3 font-medium text-black transition-colors hover:bg-zinc-200"
                        >
                            Continue
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </button>
                    </form>
                )}

                {/* PASSWORD LOGIN STEP */}
                {flowState === "PASSWORD_LOGIN" && (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-zinc-300">
                            <span>{email}</span>
                            <button type="button" onClick={() => setFlowState("EMAIL")} className="text-zinc-500 hover:text-white">Change</button>
                        </div>

                        <div>
                            <label htmlFor="password" className="sr-only">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 h-5 w-5 text-zinc-500" />
                                <input
                                    id="password"
                                    type="password"
                                    required
                                    autoFocus
                                    className="w-full rounded-lg border border-white/10 bg-black/50 py-3 pl-10 pr-4 text-white placeholder-zinc-500 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && <p className="text-sm text-red-400">{error}</p>}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group flex w-full items-center justify-center gap-2 rounded-lg bg-white py-3 font-medium text-black transition-colors hover:bg-zinc-200 disabled:opacity-50"
                        >
                            {isLoading ? "Signing in..." : "Sign In"}
                            {!isLoading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
                        </button>
                    </form>
                )}

                {/* PROMPT CREATE ACCOUNT STEP */}
                {flowState === "PROMPT_CREATE" && (
                    <div className="space-y-4">
                        <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4 text-center text-sm text-yellow-200">
                            It looks like <strong>{email}</strong> isn&apos;t registered yet. Would you like to create an account?
                        </div>

                        <button
                            onClick={() => setFlowState("PASSWORD_REGISTER")}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-white py-3 font-medium text-black transition-colors hover:bg-zinc-200"
                        >
                            Yes, create account
                        </button>

                        <button
                            onClick={() => setFlowState("EMAIL")}
                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-transparent py-3 font-medium text-zinc-400 transition-colors hover:text-white"
                        >
                            No, use a different email
                        </button>
                    </div>
                )}

                {/* REGISTER PASSWORD STEP */}
                {flowState === "PASSWORD_REGISTER" && (
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-zinc-300">
                            <span>{email}</span>
                            <button type="button" onClick={() => setFlowState("EMAIL")} className="text-zinc-500 hover:text-white">Change</button>
                        </div>

                        <div>
                            <label htmlFor="reg-password" className="sr-only">Choose Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 h-5 w-5 text-zinc-500" />
                                <input
                                    id="reg-password"
                                    type="password"
                                    required
                                    autoFocus
                                    className="w-full rounded-lg border border-white/10 bg-black/50 py-3 pl-10 pr-4 text-white placeholder-zinc-500 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
                                    placeholder="Choose a password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && <p className="text-sm text-red-400">{error}</p>}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group flex w-full items-center justify-center gap-2 rounded-lg bg-white py-3 font-medium text-black transition-colors hover:bg-zinc-200 disabled:opacity-50"
                        >
                            {isLoading ? "Creating Account..." : "Sign Up"}
                            {!isLoading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
                        </button>
                    </form>
                )}

                {flowState === "EMAIL" && (
                    <>
                        <div className="my-8 flex items-center gap-4">
                            <div className="h-px flex-1 bg-white/10" />
                            <span className="text-sm text-zinc-500">OR</span>
                            <div className="h-px flex-1 bg-white/10" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => signInWithGoogle()}
                                className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                            >
                                <Chrome className="h-4 w-4" />
                                Google
                            </button>
                            <button
                                onClick={() => signInWithGithub()}
                                className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                            >
                                <Github className="h-4 w-4" />
                                GitHub
                            </button>
                        </div>
                    </>
                )}

                <p className="mt-8 text-center text-sm text-zinc-500">
                    <Link href="/" className="hover:text-white">Back to Home</Link>
                </p>
            </motion.div>
        </div>
    );
}
