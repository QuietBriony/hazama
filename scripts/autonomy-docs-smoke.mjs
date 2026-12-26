#!/usr/bin/env node
// 文書の検査。実際に困ることだけを見る。
//   必要な文書がない／リンクの先がない／ないスクリプトを案内する／試遊案内のボタン名が画面にない／新しい記録に日付がない
// docs/source（原典）と archive（保管）は、書いた時のまま残すので見ない。

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const CORE = [
  "README.md", "AGENTS.md", "docs/CHANGELOG.md", "docs/COLLAB-CLAUDE-AND-CODEX.md",
  "docs/autonomy/README.md", "docs/autonomy/STACK-INDEX.md", "docs/autonomy/AUTONOMOUS-RUN.md",
  "docs/autonomy/BACKLOG.md", "docs/autonomy/SESSION-LEDGER.md",
  "docs/playtest/invite-ja.md", "docs/playtest/invite-en.md",
  "docs/playtest/first-round.md", "docs/playtest/human-playtest-template.md"
];
// はじめて来た人が、README から一度でたどれるもの。
const FROM_README = [
  "AGENTS.md", "docs/CHANGELOG.md", "docs/autonomy/STACK-INDEX.md", "docs/autonomy/AUTONOMOUS-RUN.md",
  "docs/autonomy/BACKLOG.md", "docs/playtest/invite-ja.md", "docs/playtest/first-round.md"
];
// 記録には、その時のスクリプト名が残る。名前を確かめるのは、いま使う手引きだけ。
const RECORDS = /^docs\/(CHANGELOG\.md|autonomy\/SESSION-LEDGER\.md|evolution\/|research\/|playtest\/(?!invite-|first-round|human-playtest|gardens))/;
const INVITE = "docs/playtest/invite-ja.md";
const INVITE_EN = "docs/playtest/invite-en.md";
const LEDGER = "docs/autonomy/SESSION-LEDGER.md";

const root = process.cwd();
const failures = new Set();
const check = (ok, message) => { if (!ok) failures.add(message); };

// 実際の綴りの一覧と比べる。大文字と小文字の違いは、Windows では動いても GitHub では切れる。
const files = new Set(["."]);
(function walk(dir) {
  for (const entry of readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (/^(\.git|\.claude|\.playwright-cli|node_modules|output)$/.test(entry.name)) continue;
    const name = path.posix.join(dir, entry.name);
    files.add(name);
    if (entry.isDirectory()) walk(name);
  }
})("");

const read = (file) => files.has(file) ? readFileSync(path.join(root, file), "utf8").replaceAll("\r\n", "\n") : "";
const prose = (file) => read(file).replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1/gm, "").replace(/`[^`\n]*`/g, "");
const links = (file) => [...prose(file).matchAll(/\]\(<?([^\s)>]+)/g)]
  .map(([, target]) => target)
  .filter((target) => !/^([a-z][\w+.-]+:|[/#])/i.test(target))
  .map((target) => {
    const to = decodeURIComponent(target.replace(/[?#].*$/, ""));
    return { target, to: path.posix.join(path.posix.dirname(file), to).replace(/\/$/, "") };
  });

for (const file of CORE) check(files.has(file), `必要な文書がない: ${file}`);
const fromReadme = links("README.md").map(({ to }) => to);
for (const file of FROM_README) check(fromReadme.includes(file), `README.md からリンクがない: ${file}`);

const documents = [...files].filter((file) => file.endsWith(".md") && !/(^|\/)archive\/|^docs\/source\//.test(file));
let linkCount = 0;
for (const file of documents) {
  for (const { target, to } of links(file)) {
    linkCount += 1;
    check(files.has(to), `リンクの先がない: ${file} → ${target}`);
  }
  if (RECORDS.test(file)) continue;
  for (const [script] of read(file).matchAll(/\bscripts\/[\w.-]+\.mjs\b/g)) {
    check(files.has(script), `ないスクリプトを案内している: ${file} → ${script}`);
  }
}

// 画面の文字と丸ごと同じか、説明文の中に「」付きで出てくること（slice.js が作るボタンは説明文にある）。
const page = read("index.html").replace(/<!--[\s\S]*?-->|<(script|style)[\s\S]*?<\/\1>/g, "");
const texts = new Set([...page.matchAll(/>([^<>]+)</g)].map(([, text]) => text.trim()));
const labels = [...prose(INVITE).matchAll(/「([^「」\n]+)」/g)].map(([, label]) => label);
for (const label of labels) {
  check(texts.has(label) || page.includes(`「${label}」`), `画面にないボタン名: ${INVITE} 「${label}」`);
}
// 英語の案内は太字がボタン名。英語の訳か、画面と slice.js にもとからある英語と、丸ごと同じこと。
const english = new Set(Object.values(JSON.parse(read("locales/en.json") || "{}").strings ?? {}));
const code = read("slice.js");
const bold = [...prose(INVITE_EN).matchAll(/\*\*([^*\n]+)\*\*/g)].map(([, label]) => label);
for (const label of bold) {
  check(english.has(label) || texts.has(label) || code.includes(`"${label}"`), `画面にないボタン名: ${INVITE_EN} **${label}**`);
}

const [newest = "（見出しがない）"] = prose(LEDGER).match(/^## (?!Entry Format$).*$/m) ?? [];
const [, day = ""] = newest.match(/^## (\d{4}-\d{2}-\d{2})(?!\d)/) ?? [];
const date = new Date(`${day}T00:00:00Z`);
check(!Number.isNaN(date.getTime()) && date.toISOString().startsWith(day), `いちばん新しい記録に日付がない: ${LEDGER} ${newest}`);

if (failures.size > 0) {
  console.error("autonomy-docs smoke FAIL");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`autonomy-docs smoke PASS (${documents.length} documents, ${linkCount} links, ${labels.length + bold.length} button labels)`);
}
