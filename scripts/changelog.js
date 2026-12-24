import fs from "fs";

const CHANGELOG = "CHANGELOG.md";
const UNRELEASED = "Unreleased";
const GROUPS = [
  "Breaking changes",
  "Features",
  "Fixes",
  "Refactors",
  "Documentation",
  "Chores",
];

function parse(content) {
  const [intro, ...rest] = content.split(/^## /m);
  const sections = rest.map((raw) => {
    const [title, ...body] = raw.split("\n");
    return { title: title.trim(), body: body.join("\n").trim() };
  });

  return { intro: intro.trim(), sections };
}

function serialize({ intro, sections }) {
  const blocks = sections.map(({ title, body }) =>
    body ? `## ${title}\n\n${body}` : `## ${title}`
  );

  return [intro, ...blocks].join("\n\n") + "\n";
}

function parseGroups(body) {
  const [loose, ...rest] = body.split(/^### /m);
  if (loose.trim()) {
    throw new Error(`Move every "${UNRELEASED}" line under a ### group`);
  }

  const groups = new Map();
  for (const raw of rest) {
    const [title, ...lines] = raw.split("\n");
    const name = title.trim();
    if (!GROUPS.includes(name)) {
      throw new Error(`Unknown group "${name}". Use: ${GROUPS.join(", ")}`);
    }

    const entries = [groups.get(name), lines.join("\n").trim()];
    groups.set(name, entries.filter(Boolean).join("\n"));
  }

  return groups;
}

function findUnreleased(changelog) {
  return changelog.sections.find((s) => s.title === UNRELEASED);
}

function release(changelog, version) {
  const unreleased = findUnreleased(changelog);
  const groups = parseGroups(unreleased?.body ?? "");
  const isFirst = changelog.sections.every((s) => s === unreleased);
  const entries = GROUPS.filter((name) => groups.get(name))
    .map((name) => `### ${name}\n\n${groups.get(name)}`)
    .join("\n\n");
  const body = entries || (isFirst && "First release.");
  if (!body) throw new Error(`${CHANGELOG} has nothing under "${UNRELEASED}"`);

  const date = new Date().toISOString().slice(0, 10);
  const index = changelog.sections.indexOf(unreleased);
  changelog.sections.splice(
    index,
    1,
    { title: UNRELEASED, body: GROUPS.map((name) => `### ${name}`).join("\n\n") },
    { title: `${version} - ${date}`, body }
  );

  fs.writeFileSync(CHANGELOG, serialize(changelog));
}

function notes(changelog, version) {
  const released = changelog.sections.filter((s) => s.title !== UNRELEASED);
  const section = released.find((s) => s.title.split(" ")[0] === version);
  if (!section?.body) {
    throw new Error(`${CHANGELOG} has no notes for ${version}`);
  }

  const pending = parseGroups(findUnreleased(changelog)?.body ?? "");
  if ([...pending.values()].some(Boolean)) {
    throw new Error(
      `"${UNRELEASED}" still has entries that would ship in ${version}. Move them under ${version} in ${CHANGELOG}`
    );
  }

  return section.body;
}

const [command, version] = process.argv.slice(2);
if (!["release", "notes"].includes(command) || !version) {
  console.error("Usage: node scripts/changelog.js <release|notes> <version>");
  process.exit(1);
}

try {
  const changelog = parse(fs.readFileSync(CHANGELOG, "utf8"));

  if (command === "release") release(changelog, version);
  else console.log(notes(changelog, version));
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
