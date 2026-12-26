#!/usr/bin/env node

import { createRequire } from "module";
import { Command } from "commander";
import add from "../commands/add.js";
import remove from "../commands/remove.js";
import list from "../commands/list.js";
import init from "../commands/init.js";

const require = createRequire(import.meta.url);

let pkgVersion = "0.0.0";
try {
  const pkg = require("../package.json");
  pkgVersion = pkg.version || pkgVersion;
} catch {}

const program = new Command();

program
  .name("matcha")
  .description("A UI components CLI for Nuxt + Tailwind")
  .version(pkgVersion);

program
  .command("add <component>")
  .description("Add a component")
  .option(
    "-o, --overwrite",
    "Overwrite local files that differ from the templates without asking"
  )
  .action(add);

program
  .command("remove <component>")
  .description("Remove a component")
  .action(remove);

program.command("list").description("List available components").action(list);

program
  .command("init")
  .description("Initialize Matcha in your project")
  .option("--without-packages", "Skip installing npm packages")
  .action(init);

program.parse(process.argv);
