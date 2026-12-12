import fs from "fs-extra";
import path from "path";
import chalk from "chalk";
import inquirer from "inquirer";

const PROMPT_CHOICES = [
  { name: "Skip (keep my version)", value: "skip" },
  { name: "Overwrite", value: "overwrite" },
  { name: "Skip all remaining conflicts", value: "skip-all" },
  { name: "Overwrite all remaining conflicts", value: "overwrite-all" },
];

export function createConflictResolver({ force = false } = {}) {
  let rememberedAnswer = force ? "overwrite" : null;
  const canPrompt = Boolean(process.stdin.isTTY && process.stdout.isTTY);

  async function resolve(label, changedFiles) {
    if (rememberedAnswer) return rememberedAnswer;

    if (!canPrompt) {
      warnSkippedNonInteractive(label);
      return "skip";
    }

    const action = await askUser(label, changedFiles);

    if (action === "skip-all") rememberedAnswer = "skip";
    if (action === "overwrite-all") rememberedAnswer = "overwrite";

    return action.startsWith("overwrite") ? "overwrite" : "skip";
  }

  return { resolve };
}

function warnSkippedNonInteractive(label) {
  console.log(
    chalk.yellow(
      `⚠️  ${label} has local changes, skipped (non-interactive). Re-run with --overwrite to replace it.`
    )
  );
}

async function askUser(label, changedFiles) {
  const fileList = changedFiles.map((file) => `    ${file}`).join("\n");

  const { action } = await inquirer.prompt([
    {
      type: "select",
      name: "action",
      message: `${chalk.yellow(label)} differs from the template:\n${fileList}\n  What should I do?`,
      default: "skip",
      choices: PROMPT_CHOICES,
    },
  ]);

  return action;
}

export async function safeCopy(src, dest, label, resolver) {
  const files = await compareWithTemplate(src, dest);

  const missing = files.filter((f) => f.status === "missing");
  const changed = files.filter((f) => f.status === "changed");

  if (missing.length === 0 && changed.length === 0) return "unchanged";

  let overwrite = false;

  if (changed.length > 0) {
    const answer = await resolver.resolve(
      label,
      changed.map((f) => f.name)
    );

    overwrite = answer === "overwrite";
  }

  const shouldCopy = (f) =>
    f.status === "missing" || (f.status === "changed" && overwrite);

  for (const file of files.filter(shouldCopy)) {
    await fs.ensureDir(path.dirname(file.to));
    await fs.copy(file.from, file.to, { overwrite: true });
  }

  if (changed.length === 0) return "created";
  if (overwrite) return "updated";

  return missing.length > 0 ? "partial" : "skipped";
}

async function compareWithTemplate(src, dest) {
  const isDirectory = (await fs.stat(src)).isDirectory();
  const relativePaths = isDirectory ? await listFilesRecursive(src) : [""];

  const result = [];

  for (const rel of relativePaths) {
    const from = path.join(src, rel);
    const to = path.join(dest, rel);
    const name = rel || path.basename(to);

    let status = "same";

    if (!(await fs.pathExists(to))) status = "missing";
    else if (!(await hasSameContent(from, to))) status = "changed";

    result.push({ from, to, name, status });
  }

  return result;
}

async function listFilesRecursive(dir, base = dir) {
  const files = [];

  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await listFilesRecursive(fullPath, base)));
    } else {
      files.push(path.relative(base, fullPath));
    }
  }

  return files;
}

async function hasSameContent(fileA, fileB) {
  const [a, b] = await Promise.all([fs.readFile(fileA), fs.readFile(fileB)]);

  return a.equals(b);
}
