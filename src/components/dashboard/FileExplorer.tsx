import { Folder, FileCode, ChevronRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import { GeneratedFile } from "@/lib/gemini";

interface FileExplorerProps {
    files: GeneratedFile[];
    onFileSelect: (file: GeneratedFile) => void;
    selectedFile: GeneratedFile | null;
}

interface TreeNode {
    name: string;
    path: string;
    type: "file" | "folder";
    children?: Record<string, TreeNode>;
    file?: GeneratedFile;
}

export default function FileExplorer({ files, onFileSelect, selectedFile }: FileExplorerProps) {
    // Build tree from flat file list
    const root: Record<string, TreeNode> = {};

    files.forEach(file => {
        const parts = file.path.split('/');
        let current = root;

        parts.forEach((part, i) => {
            const isFile = i === parts.length - 1;
            const pathSoFar = parts.slice(0, i + 1).join('/');

            if (!current[part]) {
                current[part] = {
                    name: part,
                    path: pathSoFar,
                    type: isFile ? "file" : "folder",
                    children: isFile ? undefined : {},
                    file: isFile ? file : undefined
                };
            }

            if (!isFile) {
                current = current[part].children!;
            }
        });
    });

    return (
        <div className="h-full overflow-y-auto bg-zinc-900/50 p-2 text-sm text-zinc-400">
            <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Explorer
            </div>
            <FileTree
                nodes={root}
                onFileSelect={onFileSelect}
                selectedPath={selectedFile?.path}
            />
        </div>
    );
}

function FileTree({ nodes, onFileSelect, selectedPath }: {
    nodes: Record<string, TreeNode>,
    onFileSelect: (f: GeneratedFile) => void,
    selectedPath?: string
}) {
    return (
        <ul className="space-y-0.5">
            {Object.values(nodes).sort((a, b) => {
                if (a.type === b.type) return a.name.localeCompare(b.name);
                return a.type === "folder" ? -1 : 1;
            }).map((node) => (
                <FileNode
                    key={node.path}
                    node={node}
                    onFileSelect={onFileSelect}
                    selectedPath={selectedPath}
                />
            ))}
        </ul>
    );
}

function FileNode({ node, onFileSelect, selectedPath }: {
    node: TreeNode,
    onFileSelect: (f: GeneratedFile) => void,
    selectedPath?: string
}) {
    const [isOpen, setIsOpen] = useState(true);
    const isSelected = node.path === selectedPath;

    if (node.type === "folder") {
        return (
            <li>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex w-full items-center gap-1.5 rounded-md px-2 py-1 hover:bg-white/5 hover:text-white"
                >
                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <Folder size={14} className="text-blue-400" />
                    <span>{node.name}</span>
                </button>
                {isOpen && node.children && (
                    <div className="pl-4">
                        <FileTree
                            nodes={node.children}
                            onFileSelect={onFileSelect}
                            selectedPath={selectedPath}
                        />
                    </div>
                )}
            </li>
        );
    }

    return (
        <li>
            <button
                onClick={() => node.file && onFileSelect(node.file)}
                className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1 transition-colors ${isSelected
                    ? "bg-blue-500/20 text-blue-200"
                    : "hover:bg-white/5 hover:text-white"
                    }`}
            >
                <div className="w-3.5" /> {/* Indent for missing chevron */}
                <FileCode size={14} className={isSelected ? "text-blue-200" : "text-zinc-500"} />
                <span>{node.name}</span>
            </button>
        </li>
    );
}
