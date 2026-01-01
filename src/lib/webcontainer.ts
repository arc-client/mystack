import { WebContainer } from "@webcontainer/api";
import { GeneratedFile } from "./gemini";
import { convertToWebContainerFiles } from "./fileManager";

let webcontainerInstance: WebContainer | null = null;

export async function getWebContainer(): Promise<WebContainer> {
    if (!webcontainerInstance) {
        webcontainerInstance = await WebContainer.boot();
    }
    return webcontainerInstance;
}

export async function mountFiles(files: GeneratedFile[]): Promise<void> {
    const wc = await getWebContainer();
    const fsTree = convertToWebContainerFiles(files);
    await wc.mount(fsTree);
}

export async function runCommand(
    command: string,
    args: string[],
    onOutput?: (data: string) => void
): Promise<number> {
    const wc = await getWebContainer();
    const process = await wc.spawn(command, args);

    process.output.pipeTo(
        new WritableStream({
            write(data) {
                onOutput?.(data);
            },
        })
    );

    return process.exit;
}

export async function installDependencies(
    onOutput?: (data: string) => void
): Promise<number> {
    return runCommand("npm", ["install"], onOutput);
}

export async function startDevServer(
    onOutput?: (data: string) => void
): Promise<string> {
    const wc = await getWebContainer();

    // Start the dev server
    const devProcess = await wc.spawn("npm", ["run", "dev"]);

    devProcess.output.pipeTo(
        new WritableStream({
            write(data) {
                onOutput?.(data);
            },
        })
    );

    // Wait for the server URL
    return new Promise((resolve) => {
        wc.on("server-ready", (port, url) => {
            resolve(url);
        });
    });
}

export async function teardown(): Promise<void> {
    if (webcontainerInstance) {
        webcontainerInstance.teardown();
        webcontainerInstance = null;
    }
}
