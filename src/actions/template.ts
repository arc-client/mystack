"use server";

import fs from "fs/promises";
import path from "path";

export interface TemplateFile {
    path: string;
    content: string;
}

const TEMPLATE_DIR = path.join(process.cwd(), "template-project");

async function getFilesRecursively(dir: string, baseDir: string): Promise<TemplateFile[]> {
    const files: TemplateFile[] = [];
    const items = await fs.readdir(dir, { withFileTypes: true });

    for (const item of items) {
        const fullPath = path.join(dir, item.name);
        const relativePath = path.relative(baseDir, fullPath).replace(/\\/g, "/");

        if (item.isDirectory()) {
            files.push(...(await getFilesRecursively(fullPath, baseDir)));
        } else {
            // Skip binary files or specific large files if needed
            if (item.name.endsWith('.ico') || item.name.endsWith('.png') || item.name.endsWith('.svg')) {
                // For now, might skip binaries or handle them as base64 if needed by WebContainer.
                // WebContainer supports mounting string contents. For binary, usually need Uint8Array but JSON passing is tricky.
                // For simple SVG/text, read as utf-8.
                // For real binary, we might need a different strategy, but for this template (Next.js app), 
                // svgs are text-based. ico is binary.

                if (item.name.endsWith('.ico')) {
                    continue; // Skip ico for now to avoid encoding issues text-only transfer
                }
            }

            const content = await fs.readFile(fullPath, "utf-8");
            files.push({ path: relativePath, content });
        }
    }

    return files;
}

export async function getTemplateFiles(): Promise<TemplateFile[]> {
    try {
        return await getFilesRecursively(TEMPLATE_DIR, TEMPLATE_DIR);
    } catch (error) {
        console.error("Error reading template files:", error);
        return [];
    }
}
