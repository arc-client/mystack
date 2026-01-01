"use client";

import Link from "next/link";
import { Github, Twitter } from "lucide-react";

export default function Footer() {
    return (
        <footer className="border-t border-white/10 bg-black">
            <div className="mx-auto max-w-7xl px-6 py-12 md:flex md:items-center md:justify-between lg:px-8">
                <div className="flex justify-center space-x-6 md:order-2">
                    <Link href="#" className="text-zinc-400 hover:text-zinc-300">
                        <span className="sr-only">Twitter</span>
                        <Twitter className="h-5 w-5" />
                    </Link>
                    <Link href="#" className="text-zinc-400 hover:text-zinc-300">
                        <span className="sr-only">GitHub</span>
                        <Github className="h-5 w-5" />
                    </Link>
                </div>
                <div className="mt-8 md:order-1 md:mt-0">
                    <p className="text-center text-xs leading-5 text-zinc-500">
                        &copy; {new Date().getFullYear()} MyStack. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
