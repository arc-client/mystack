"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { generateProjectFromPrompt, GeneratedProject, GeneratedFile } from "@/lib/gemini";
import { saveProjectToFirebase } from "@/lib/fileManager";
import { mountFiles, installDependencies, startDevServer, teardown } from "@/lib/webcontainer";
import { getTemplateFiles } from "@/actions/template";
import Preview from "@/components/dashboard/Preview";
import Terminal from "@/components/dashboard/Terminal";
import FileExplorer from "@/components/dashboard/FileExplorer";
import CodeViewer from "@/components/dashboard/CodeViewer";
import { Send, Loader2, Play, Terminal as TerminalIcon, Code, Eye, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
    role: "user" | "assistant";
    content: string;
}

type Tab = "code" | "preview";

export default function WorkspacePage() {
    const { user } = useAuth();

    // State
    const [prompt, setPrompt] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [activeTab, setActiveTab] = useState<Tab>("preview");
    const [showTerminal, setShowTerminal] = useState(true);

    // Project State
    const [currentProject, setCurrentProject] = useState<GeneratedProject | null>(null);
    const [selectedFile, setSelectedFile] = useState<GeneratedFile | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewStatus, setPreviewStatus] = useState("");
    const [terminalLogs, setTerminalLogs] = useState<string[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        return () => {
            teardown();
        };
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() || isGenerating || !user) return;

        const userMessage = prompt.trim();
        setPrompt("");
        setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
        setIsGenerating(true);
        setTerminalLogs([]); // Clear logs on new run or keep them? Maybe keep.

        // Switch to preview on new prompt usually
        setActiveTab("preview");

        try {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            const apiKey = userDoc.data()?.geminiApiKey;

            if (!apiKey) {
                setMessages(prev => [...prev, { role: "assistant", content: "Please add your Gemini API key in Settings." }]);
                setIsGenerating(false);
                return;
            }

            setMessages(prev => [...prev, { role: "assistant", content: "Working on it..." }]);

            // 1. Get Template Files (if first run)
            let filesToContext = currentProject?.files || [];
            if (filesToContext.length === 0) {
                setPreviewStatus("Loading template...");
                const templateFiles = await getTemplateFiles();
                filesToContext = templateFiles;
            }

            // 2. Generate Modification
            const modifications = await generateProjectFromPrompt(userMessage, apiKey, filesToContext);

            // 3. Merge modifications
            const newFilesMap = new Map(filesToContext.map(f => [f.path, f]));
            modifications.files.forEach(f => {
                newFilesMap.set(f.path, f); // Overwrite or add
            });
            const updatedFiles = Array.from(newFilesMap.values());

            const newProject = {
                projectName: currentProject?.projectName || modifications.projectName || "my-app",
                files: updatedFiles
            };

            setCurrentProject(newProject);

            setMessages(prev => {
                const newMsgs = [...prev];
                newMsgs[newMsgs.length - 1] = { role: "assistant", content: `Updated ${modifications.files.length} files.` };
                return newMsgs;
            });

            // 4. Mount & Run
            setPreviewStatus("Mounting files...");
            await mountFiles(updatedFiles);

            // Only install if package.json changed or first run
            const packageJsonChanged = modifications.files.some(f => f.path === "package.json");
            if (packageJsonChanged || !previewUrl) {
                setPreviewStatus("Installing dependencies...");
                setTerminalLogs(prev => [...prev, "Running npm install..."]);
                await installDependencies((data) => setTerminalLogs(prev => [...prev, data]));
            }

            if (!previewUrl) {
                setPreviewStatus("Starting server...");
                setTerminalLogs(prev => [...prev, "Starting dev server..."]);
                const url = await startDevServer((data) => setTerminalLogs(prev => [...prev, data]));
                setPreviewUrl(url);
            } else {
                // If server already running, WebContainer usually hot reloads files automatically on mount
                setTerminalLogs(prev => [...prev, "Files updated, hot reloading..."]);
            }
            setPreviewStatus("");

        } catch (error: any) {
            setMessages(prev => [...prev, { role: "assistant", content: `Error: ${error.message}` }]);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex h-[calc(100vh-4rem)] overflow-hidden bg-black text-white">
            {/* LEFT: Chat Panel */}
            <div className="flex w-80 flex-col border-r border-white/10 bg-zinc-900/50">
                <div className="flex-1 overflow-auto p-4">
                    {messages.length === 0 && (
                        <div className="mt-10 text-center text-zinc-500">
                            <h3 className="mb-2 font-semibold text-white">Project Assistant</h3>
                            <p className="text-sm">Enter a prompt to create or edit your project.</p>
                        </div>
                    )}
                    <div className="space-y-4">
                        {messages.map((m, i) => (
                            <div key={i} className={`rounded-lg p-3 text-sm ${m.role === 'user' ? 'bg-zinc-800' : 'bg-transparent text-zinc-300'}`}>
                                <span className="mb-1 block text-xs font-bold text-zinc-500 uppercase">{m.role}</span>
                                {m.content}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                <div className="border-t border-white/10 p-4">
                    <form onSubmit={handleSubmit} className="relative">
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="How can I help you today?"
                            className="w-full resize-none rounded-xl border border-white/10 bg-zinc-950 p-3 pr-10 text-sm focus:border-white/20 focus:outline-none"
                            rows={3}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSubmit(e);
                                }
                            }}
                        />
                        <button
                            type="submit"
                            disabled={isGenerating || !prompt.trim()}
                            className="absolute bottom-3 right-3 rounded-lg p-1.5 text-white hover:bg-white/10 disabled:opacity-50"
                        >
                            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                        </button>
                    </form>
                </div>
            </div>

            {/* RIGHT: Workbench */}
            <div className="flex flex-1 flex-col bg-[#0d1117]">
                {/* Top Bar */}
                <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900 px-4 py-2">
                    <div className="flex gap-2">
                        <button
                            onClick={() => setActiveTab('code')}
                            className={`flex items-center gap-2 rounded px-3 py-1.5 text-xs font-medium transition-colors ${activeTab === 'code' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'}`}
                        >
                            <Code size={14} /> Code
                        </button>
                        <button
                            onClick={() => setActiveTab('preview')}
                            className={`flex items-center gap-2 rounded px-3 py-1.5 text-xs font-medium transition-colors ${activeTab === 'preview' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'}`}
                        >
                            <Eye size={14} /> Preview
                        </button>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                        {previewStatus && (
                            <span className="flex items-center gap-2 text-blue-400">
                                <Loader2 size={12} className="animate-spin" /> {previewStatus}
                            </span>
                        )}
                    </div>
                </div>

                {/* Start Content Area */}
                <div className="flex flex-1 overflow-hidden">
                    {/* File Tree (only visible in Code mode or always? Bolt has it as side panel. Let's keep it left of code/preview) */}
                    <div className="w-64 border-r border-white/10 bg-zinc-900/30">
                        <FileExplorer
                            files={currentProject?.files || []}
                            onFileSelect={(f) => {
                                setSelectedFile(f);
                                setActiveTab('code');
                            }}
                            selectedFile={selectedFile}
                        />
                    </div>

                    {/* Main View */}
                    <div className="flex flex-1 flex-col overflow-hidden">
                        <div className="flex-1 overflow-hidden relative">
                            {activeTab === 'code' ? (
                                <CodeViewer file={selectedFile} />
                            ) : (
                                <Preview url={previewUrl} isLoading={isGenerating && !previewUrl} status={previewStatus} />
                            )}
                        </div>

                        {/* Terminal Panel (Toggle-able) */}
                        <div className={`border-t border-white/10 bg-black transition-all duration-300 ${showTerminal ? 'h-48' : 'h-8'}`}>
                            <div
                                className="flex cursor-pointer items-center justify-between border-b border-white/10 px-4 py-1.5 hover:bg-white/5"
                                onClick={() => setShowTerminal(!showTerminal)}
                            >
                                <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                                    <TerminalIcon size={12} /> Terminal
                                </div>
                                <ChevronDown size={12} className={`text-zinc-500 transition-transform ${showTerminal ? '' : 'rotate-180'}`} />
                            </div>
                            {showTerminal && <Terminal logs={terminalLogs} />}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
