import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { config } from "./config";

const execFileAsync = promisify(execFile);

export async function transcribeWithWhisper(audio: Buffer, extension = "webm") {
  const dir = path.join(tmpdir(), "civicvoice");
  await mkdir(dir, { recursive: true });
  const id = randomUUID();
  const audioPath = path.join(dir, `${id}.${extension}`);
  await writeFile(audioPath, audio);

  try {
    const { stdout } = await execFileAsync(config.whisperCommand, [
      audioPath,
      "--model",
      config.whisperModel,
      "--output_format",
      "txt",
      "--output_dir",
      dir
    ]);

    const textPath = path.join(dir, `${id}.txt`);
    const fileText = await readFile(textPath, "utf8").catch(() => "");
    const transcript = fileText.trim() || stdout.trim();

    if (transcript) {
      return transcript;
    }

    throw new Error("Whisper returned an empty transcript");
  } catch (error) {
    if (!config.enableLocalVoiceFallback) {
      throw error;
    }

    return "Voice sample received. Local Whisper is not available, so this demo fallback transcript was used.";
  } finally {
    await rm(audioPath, { force: true }).catch(() => undefined);
  }
}

export async function synthesizeWithPiper(text: string) {
  const dir = path.join(tmpdir(), "civicvoice");
  await mkdir(dir, { recursive: true });
  const id = randomUUID();
  const outputPath = path.join(dir, `${id}.wav`);

  try {
    await synthesizeProcess(text, outputPath);

    const audio = await readFile(outputPath);
    return audio;
  } finally {
    await rm(outputPath, { force: true }).catch(() => undefined);
  }
}

async function synthesizeProcess(text: string, outputPath: string) {
  const { spawn } = await import("node:child_process");

  await new Promise<void>((resolve, reject) => {
    const child = spawn(config.piperCommand, [
      "--model",
      config.piperVoicePath,
      "--output_file",
      outputPath
    ]);

    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(stderr || `Piper exited with ${code}`));
      }
    });
    child.stdin.write(text);
    child.stdin.end();
  });
}
