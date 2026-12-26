import fs from "fs-extra";
import path from "path";
import inquirer from "inquirer";
import chalk from "chalk";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { execa } from "execa";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const root = process.cwd();

const templateRoot = path.resolve(__dirname, "../templates");

const filesToCopy = [
  { src: "components.json", dest: "components.json" },
  {
    src: "scripts/generateIconTypes.script.js",
    dest: "scripts/generateIconTypes.script.js",
  },
  { src: "assets/css/main.css", dest: "app/assets/css/main.css" },
  { src: "tsconfig.json", dest: "tsconfig.json" },
  { src: "types/styles.d.ts", dest: "types/styles.d.ts" },
  { src: "types/icons.ts", dest: "app/types/icons.ts" },
  { src: "utils/styles.ts", dest: "app/utils/styles.ts" },
  { src: "utils/twMerge.ts", dest: "app/utils/twMerge.ts" },
];

const dirsToCopy = [{ src: "assets/icons", dest: "app/assets/icons" }];

const NUXT_CONFIG = "nuxt.config.ts";

const REQUIRED_NUXT_SETTINGS = [
  "motion-v/nuxt",
  "@nuxt/fonts",
  "families",
  "@tailwindcss/vite",
  "vite-svg-loader",
  "assets/css/main.css",
  "build:manifest",
];

const dependencies = ["motion-v@^2.15.0", "@nuxt/fonts"];

const devDependencies = [
  "tailwindcss",
  "postcss",
  "autoprefixer",
  "vite-svg-loader",
  "tailwind-merge@^3",
  "@tailwindcss/vite",
  "typescript",
  "@types/node",
];

async function npmInstall(packages, { dev }) {
  const args = ["install", ...(dev ? ["-D"] : []), ...packages];
  await execa("npm", args, { stdio: "inherit" });
}

async function installPackages() {
  console.log(chalk.blue("\n→ Installing dependencies"));
  try {
    await npmInstall(dependencies, { dev: false });
    await npmInstall(devDependencies, { dev: true });
    console.log(chalk.green("✔ Installed dependencies"));
  } catch (err) {
    console.log(chalk.red("✖ Failed to install packages"));
    console.error(err);
  }
}

async function setUpNuxtConfig() {
  const template = await fs.readFile(
    path.join(templateRoot, NUXT_CONFIG),
    "utf8"
  );
  const dest = path.join(root, NUXT_CONFIG);

  if (!(await fs.pathExists(dest))) {
    await fs.writeFile(dest, template);
    console.log(chalk.green(`✔ Created ${NUXT_CONFIG}`));
    return true;
  }

  const config = await fs.readFile(dest, "utf8");
  if (REQUIRED_NUXT_SETTINGS.every((setting) => config.includes(setting))) {
    console.log(chalk.gray(`• ${NUXT_CONFIG} is already set up`));
    return true;
  }

  console.log(
    chalk.yellow(
      `\n! ${NUXT_CONFIG} already exists and was not changed. Add what is missing from this config:\n`
    )
  );
  console.log(chalk.gray(template));
  return false;
}

export default async function init(options = {}) {
  console.log(chalk.cyan("Setting up Matcha"));

  for (const { src: srcRel, dest: destRel } of filesToCopy) {
    const src = path.join(templateRoot, srcRel);
    const dest = path.join(root, destRel);

    const exists = await fs.pathExists(dest);
    if (exists) {
      const { overwrite } = await inquirer.prompt([
        {
          type: "confirm",
          name: "overwrite",
          message: `${chalk.yellow(destRel)} already exists. Overwrite?`,
          default: false,
        },
      ]);

      if (!overwrite) {
        console.log(chalk.gray(`→ Skipped ${destRel}`));
        continue;
      }
    }

    await fs.ensureDir(path.dirname(dest));
    await fs.copy(src, dest);
    console.log(chalk.green(`✔ Created ${destRel}`));
  }

  for (const { src: srcRel, dest: destRel } of dirsToCopy) {
    const src = path.join(templateRoot, srcRel);
    const dest = path.join(root, destRel);

    const exists = await fs.pathExists(dest);
    if (exists) {
      const { overwrite } = await inquirer.prompt([
        {
          type: "confirm",
          name: "overwrite",
          message: `${chalk.yellow(
            destRel
          )} already exists. Overwrite entire directory?`,
          default: false,
        },
      ]);

      if (!overwrite) {
        console.log(chalk.gray(`→ Skipped ${destRel}`));
        continue;
      }

      await fs.remove(dest);
    }

    await fs.copy(src, dest);
    console.log(chalk.green(`✔ Copied directory ${destRel}`));
  }

  if (!options.withoutPackages) {
    await installPackages();
  } else {
    const packages = [...dependencies, ...devDependencies].join(", ");
    console.log(chalk.yellow(`\n! Skipped packages. Install these: ${packages}`));
  }

  const isConfigured = await setUpNuxtConfig();

  console.log(
    isConfigured
      ? chalk.green("\n✔ Matcha is ready\n")
      : chalk.yellow(`! Matcha is ready once you update ${NUXT_CONFIG}\n`)
  );
}
