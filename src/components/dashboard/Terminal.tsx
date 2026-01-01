"use client";

import { useEffect, useRef } from "react";
import { Terminal as TerminalIcon } from "lucide-react";

interface TerminalProps {
    logs: string[];
}

export default function Terminal({ logs }: TerminalProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-900/50">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2">
                <TerminalIcon size={14} className="text-zinc-400" />
                <span className="text-sm font-medium text-white">Terminal</span>
            </div>

            <div
                ref={scrollRef}
                className="flex-1 overflow-auto bg-black p-4 font-mono text-xs text-green-400"
            >
                {logs.length === 0 ? (
                    <span className="text-zinc-600">Waiting for output...</span>
                ) : (
                    logs.map((log, i) => (
                        <div key={i} className="whitespace-pre-wrap">
                            {log}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
