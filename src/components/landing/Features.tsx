"use client";

import { motion } from "framer-motion";
import { Key, ShieldCheck, Github, Zap } from "lucide-react";

const features = [
    {
        icon: <Key className="h-6 w-6" />,
        title: "Bring Your Own Key",
        description: "Your API, your rules. No usage limits or hidden platform fees. Just plug in your key and code.",
    },
    {
        icon: <ShieldCheck className="h-6 w-6" />,
        title: "100% Secure",
        description: "Client-side execution for maximum privacy. Your keys never leave your browser storage.",
    },
    {
        icon: <Github className="h-6 w-6" />,
        title: "Open Source",
        description: "Transparent from the ground up. Audit the code, contribute, or fork it to build your own version.",
    },
    {
        icon: <Zap className="h-6 w-6" />,
        title: "Instant Deploy",
        description: "Vibe coding meets production speed. Generate, preview, and ship in seconds.",
    },
];

export default function Features() {
    return (
        <section className="relative bg-black py-24 sm:py-32">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        Pure Coding Freedom
                    </h2>
                    <p className="mt-4 text-lg leading-8 text-zinc-400">
                        Powered by modern vibes and your own API credentials.
                    </p>
                </div>
                <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
                    <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-4">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="flex flex-col items-start"
                            >
                                <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-900 ring-1 ring-white/10">
                                    <div className="text-white">{feature.icon}</div>
                                </div>
                                <dt className="text-base font-semibold leading-7 text-white">
                                    {feature.title}
                                </dt>
                                <dd className="mt-1 text-base leading-7 text-zinc-400">
                                    {feature.description}
                                </dd>
                            </motion.div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}
