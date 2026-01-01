import { db } from "./firebase";
import { collection, doc, setDoc, getDoc, getDocs, serverTimestamp } from "firebase/firestore";
import { GeneratedProject, GeneratedFile } from "./gemini";

export interface Project {
    id: string;
    name: string;
    createdAt: Date;
    files: GeneratedFile[];
}

// Convert GeneratedProject files to WebContainer-compatible format
export function convertToWebContainerFiles(files: GeneratedFile[]): Record<string, any> {
    const result: Record<string, any> = {};

    for (const file of files) {
        const parts = file.path.split("/");
        let current = result;

        for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            const isLast = i === parts.length - 1;

            if (isLast) {
                current[part] = {
                    file: {
                        contents: file.content,
                    },
                };
            } else {
                if (!current[part]) {
                    current[part] = {
                        directory: {},
                    };
                }
                current = current[part].directory;
            }
        }
    }

    return result;
}

// Save project to Firebase
export async function saveProjectToFirebase(
    userId: string,
    project: GeneratedProject
): Promise<string> {
    const projectsRef = collection(db, "users", userId, "projects");
    const projectDoc = doc(projectsRef);

    await setDoc(projectDoc, {
        name: project.projectName,
        createdAt: serverTimestamp(),
        files: project.files,
    });

    return projectDoc.id;
}

// Load project from Firebase
export async function loadProjectFromFirebase(
    userId: string,
    projectId: string
): Promise<Project | null> {
    const projectRef = doc(db, "users", userId, "projects", projectId);
    const projectSnap = await getDoc(projectRef);

    if (!projectSnap.exists()) {
        return null;
    }

    const data = projectSnap.data();
    return {
        id: projectSnap.id,
        name: data.name,
        createdAt: data.createdAt?.toDate() || new Date(),
        files: data.files || [],
    };
}

// List user projects
export async function listUserProjects(userId: string): Promise<Project[]> {
    const projectsRef = collection(db, "users", userId, "projects");
    const snapshot = await getDocs(projectsRef);

    return snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            id: doc.id,
            name: data.name,
            createdAt: data.createdAt?.toDate() || new Date(),
            files: data.files || [],
        };
    });
}
