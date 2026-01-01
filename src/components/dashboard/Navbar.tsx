"use client";

import { useAuth } from "@/context/AuthContext";
import { LogOut, User as UserIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function DashboardNavbar() {
    const { user, signOut } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    return (
        <nav className="border-b border-white/10 bg-black/50 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
                <Link href="/dashboard" className="text-xl font-bold text-white">
                    MyStack
                </Link>

                <div className="relative">
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center gap-2 rounded-full ring-2 ring-transparent transition-all hover:ring-white/20"
                    >
                        {user?.photoURL ? (
                            <Image
                                src={user.photoURL}
                                alt="Profile"
                                width={32}
                                height={32}
                                className="rounded-full"
                            />
                        ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800">
                                <UserIcon className="h-4 w-4 text-zinc-400" />
                            </div>
                        )}
                    </button>

                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl border border-white/10 bg-zinc-900 p-1 shadow-lg ring-1 ring-black/5 focus:outline-none">
                            <div className="px-3 py-2 text-xs text-zinc-500">
                                {user?.email}
                            </div>
                            <button
                                onClick={signOut}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-white/5"
                            >
                                <LogOut className="h-4 w-4" />
                                Sign out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
