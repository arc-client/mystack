"use client";

import { motion } from "framer-motion";
import { Loader2, ExternalLink } from "lucide-react";

interface PreviewProps {
    url: string | null;
    isLoading: boolean;
    status: string;
}

export default function Preview({ url, isLoading, status }: PreviewProps) {
    return (
        <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-900/50">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
                <span className="text-sm font-medium text-white">Preview</span>
                {url && (
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
                    >
                        Open <ExternalLink size={12} />
                    </a>
                )}
            </div>

            <div className="relative flex-1 bg-black">
                {isLoading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                        <p className="text-sm text-zinc-400">{status}</p>
                    </div>
                ) : url ? (
                    <iframe
                        src={url}
                        className="h-full w-full border-0"
                        title="Preview"
                        allow="cross-origin-isolated"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <p className="text-sm text-zinc-500">
                            Generate a project to see the preview
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
