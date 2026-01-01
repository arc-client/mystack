"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { listUserProjects, Project } from "@/lib/fileManager";
import { FolderCode, Clock } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function ProjectsPage() {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            const fetchProjects = async () => {
                try {
                    const userProjects = await listUserProjects(user.uid);
                    setProjects(userProjects);
                } catch (error) {
                    console.error("Error fetching projects:", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchProjects();
        }
    }, [user]);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">My Projects</h1>
                <p className="mt-2 text-zinc-400">View and manage your saved projects.</p>
            </div>

            {loading ? (
                <div className="text-zinc-400">Loading...</div>
            ) : projects.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-16">
                    <FolderCode className="h-12 w-12 text-zinc-600" />
                    <p className="mt-4 text-zinc-400">No projects yet</p>
                    <Link
                        href="/dashboard/workspace"
                        className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
                    >
                        Create your first project
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project, i) => (
                        <motion.div
                            key={project.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="rounded-xl border border-white/10 bg-zinc-900/50 p-6"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                                    <FolderCode className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-white">{project.name}</h3>
                                    <div className="flex items-center gap-1 text-xs text-zinc-500">
                                        <Clock size={12} />
                                        <span>{project.createdAt.toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                            <p className="mt-4 text-sm text-zinc-400">{project.files.length} files</p>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
