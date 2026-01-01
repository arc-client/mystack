"use client";

import { GeneratedFile } from "@/lib/gemini";

interface CodeViewerProps {
    file: GeneratedFile | null;
}

export default function CodeViewer({ file }: CodeViewerProps) {
    if (!file) {
        return (
            <div className="flex h-full items-center justify-center text-zinc-500">
                Select a file to view content
            </div>
        );
    }

    return (
        <div className="flex h-full flex-col">
            <div className="border-b border-white/10 bg-zinc-900 px-4 py-2 text-xs text-zinc-400">
                {file.path}
            </div>
            <div className="flex-1 overflow-auto bg-[#0d1117] p-4 font-mono text-sm text-zinc-300">
                <pre>{file.content}</pre>
            </div>
        </div>
    );
}
