import { access } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { config } from "./config";

const execFileAsync = promisify(execFile);

export async function commandExists(command: string) {
  const executable = command.includes("\\") || command.includes("/");

  if (executable) {
    try {
      await access(command);
      return true;
    } catch {
      return false;
    }
  }

  try {
    if (process.platform === "win32") {
      await execFileAsync("where", [command], { timeout: 1200 });
    } else {
      await execFileAsync("sh", ["-lc", `command -v ${shellEscape(command)}`], {
        timeout: 1200
      });
    }
    return true;
  } catch {
    return false;
  }
}

export async function fileExists(filePath: string) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function getVoiceReadiness() {
  const [whisper, piper, piperVoice] = await Promise.all([
    commandExists(config.whisperCommand),
    commandExists(config.piperCommand),
    fileExists(config.piperVoicePath)
  ]);

  return {
    whisper,
    piper: piper && piperVoice,
    piperCommand: piper,
    piperVoice
  };
}

function shellEscape(value: string) {
  return `'${value.replaceAll("'", "'\\''")}'`;
}
