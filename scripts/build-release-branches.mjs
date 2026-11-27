#!/usr/bin/env node
// Stages @rive-app/react-native (Nitro V1 build) as a self-contained package
// and, with --push, commits it to the `release/rive-react-native` branch so
// apps can install it straight from GitHub:
//
//   "@rive-app/react-native": "github:mikevocalz/rive-react-native-nitro-v1#release/rive-react-native"
//
// Usage:
//   yarn build && node scripts/build-release-branches.mjs [--out <dir>] [--push] [--remote v1]
//
// Without --push it stages, checks and packs the package and prints what it
// would commit. Nothing on any remote changes.
//
// What the staged package gets:
//   - exactly the files `npm pack` would publish (the `files` list), copied
//     without running lifecycle scripts
//   - a manifest without scripts, devDependencies, workspaces, resolutions and
//     tool configs, with `gitHead` and `riveNitroV1.sourceCommit` set to the
//     source commit
//
// Checks, which fail the run:
//   - the native build inputs consumers need are present (Package.swift,
//     podspec, Gradle/CMake files, nitrogen output, Swift and Kotlin sources)
//   - every entry point in main/types/react-native/exports exists
//   - every `#nitro/*` import in lib/ resolves through the `imports` map
//   - `npm pack` of the staged directory succeeds and its tarball holds the
//     same file list as the staged directory

import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const REPO_SLUG = 'mikevocalz/rive-react-native-nitro-v1';
const BRANCH = 'release/rive-react-native';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};

const push = flag('--push');
const remote = option('--remote', 'v1');
const outDir = resolve(option('--out', mkdtempSync(join(tmpdir(), 'rive-nitro-v1-release-'))));

function run(cmd, cmdArgs, opts = {}) {
  return execFileSync(cmd, cmdArgs, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    maxBuffer: 256 * 1024 * 1024,
    ...opts,
  }).trim();
}
const git = (gitArgs, opts) => run('git', gitArgs, opts);
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + '\n');

const sourceSha = git(['rev-parse', 'HEAD']);
const shortSha = sourceSha.slice(0, 7);

// A release commit says "from <sha>", so with --push the tracked files must
// be exactly that commit.
if (push && git(['status', '--porcelain', '--untracked-files=no'])) {
  throw new Error('Refusing to push a release branch from a working tree with uncommitted changes.');
}

// npm prints the pack report on stdout. Anything a lifecycle script prints
// would land there too and break the JSON parse, so a successful parse also
// shows no script ran.
function packReport(cwd, extraArgs) {
  const out = run('npm', ['pack', '--ignore-scripts', '--json', ...extraArgs], { cwd });
  const report = JSON.parse(out);
  // npm 10 prints an array of reports; npm 11+ may print an object keyed by name.
  const [entry] = Array.isArray(report) ? report : Object.values(report);
  return entry;
}

// ---------------------------------------------------------------------------
// 1. Stage the published file list.

const rootManifest = readJson(join(ROOT, 'package.json'));
const listing = packReport(ROOT, ['--dry-run']);
const files = listing.files.map((f) => f.path).sort();

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
for (const file of files) {
  mkdirSync(dirname(join(outDir, file)), { recursive: true });
  cpSync(join(ROOT, file), join(outDir, file));
}

// ---------------------------------------------------------------------------
// 2. Release manifest.

const DROP_FIELDS = [
  'scripts',
  'devDependencies',
  'workspaces',
  'resolutions',
  'packageManager',
  'jest',
  'eslintConfig',
  'prettier',
  'commitlint',
  'release-it',
  'create-react-native-library',
  'react-native-builder-bob',
  'publishConfig',
];
const manifest = readJson(join(outDir, 'package.json'));
for (const field of DROP_FIELDS) delete manifest[field];
manifest.repository = { type: 'git', url: `git+https://github.com/${REPO_SLUG}.git` };
manifest.bugs = { url: `https://github.com/${REPO_SLUG}/issues` };
manifest.homepage = `https://github.com/${REPO_SLUG}#readme`;
manifest.gitHead = sourceSha;
manifest.riveNitroV1 = {
  sourceCommit: sourceSha,
  upstream: 'rive-app/rive-nitro-react-native@0.5.20 (162a547ddce067ea02fbaf9d0a7bcaf3d1bb6829)',
};
writeJson(join(outDir, 'package.json'), manifest);

// ---------------------------------------------------------------------------
// 3. Checks.

const problems = [];

const REQUIRED = [
  'package.json',
  'LICENSE',
  'NOTICE',
  'README.md',
  'Package.swift',
  'RNRive.podspec',
  'nitro.json',
  'android/build.gradle',
  'android/gradle.properties',
  'android/fix-prefab.gradle',
  'android/CMakeLists.txt',
  'android/src/main/AndroidManifest.xml',
  'android/src/main/cpp/cpp-adapter.cpp',
  'nitrogen/generated/hybrid-classes.json',
  'nitrogen/generated/shared/c++',
  'nitrogen/generated/shared/javascript',
  'nitrogen/generated/apple/swift',
  'nitrogen/generated/android/kotlin',
  'apple/shared',
  'apple/new',
  'apple/legacy',
  'apple/objc/include',
  'android/src/new/java',
  'android/src/legacy/java',
];
for (const path of REQUIRED) {
  if (!existsSync(join(outDir, path))) problems.push(`missing ${path}`);
}

// Stray build output in the package means the `files` list is too broad.
for (const file of files) {
  if (/(^|\/)(build|\.gradle|\.cxx|DerivedData|Pods|node_modules)\//.test(file)) {
    problems.push(`build output shipped: ${file}`);
  }
}

const entries = [
  manifest.main,
  manifest.module,
  manifest.types,
  manifest['react-native'],
  ...Object.values(typeof manifest.bin === 'string' ? { bin: manifest.bin } : (manifest.bin ?? {})),
].filter(Boolean);
const collectExports = (target) => {
  if (typeof target === 'string') entries.push(target);
  else if (target && typeof target === 'object') Object.values(target).forEach(collectExports);
};
collectExports(manifest.exports);
for (const entry of entries) {
  if (!existsSync(join(outDir, entry))) problems.push(`entry point missing: ${entry}`);
}

// lib/ re-exports the generated runtime classes as `#nitro/<Name>`. Resolve
// each one through the `imports` map the way Node and Metro do.
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
const nitroTarget = manifest.imports?.['#nitro/*'];
if (!nitroTarget) {
  problems.push('package.json has no "#nitro/*" imports entry');
} else if (existsSync(join(outDir, 'lib'))) {
  let nitroImports = 0;
  for (const file of walk(join(outDir, 'lib')).filter((f) => /\.(c?js|d\.c?ts|d\.ts)$/.test(f))) {
    for (const [, name] of readFileSync(file, 'utf8').matchAll(/['"]#nitro\/([^'"]+)['"]/g)) {
      nitroImports += 1;
      const target = nitroTarget.replace('*', name);
      if (!existsSync(join(outDir, target))) {
        problems.push(`${relative(outDir, file)}: #nitro/${name} -> ${target} does not exist`);
      }
    }
  }
  if (nitroImports === 0) problems.push('lib/ has no #nitro/* imports; was it built?');
}

if (problems.length) {
  throw new Error(`Release package checks failed:\n  ${problems.join('\n  ')}`);
}

// Pack the staged directory as a consumer's `npm install` of the branch would
// see it, and compare file lists. The staged manifest has no scripts, so
// nothing runs.
const packDir = mkdtempSync(join(tmpdir(), 'rive-nitro-v1-pack-'));
const packed = packReport(outDir, ['--pack-destination', packDir]);
const packedFiles = packed.files.map((f) => f.path).sort();
const stagedFiles = walk(outDir)
  .map((f) => relative(outDir, f))
  .sort();
const onlyStaged = stagedFiles.filter((f) => !packedFiles.includes(f));
const onlyPacked = packedFiles.filter((f) => !stagedFiles.includes(f));
if (onlyStaged.length || onlyPacked.length) {
  throw new Error(
    'npm pack of the staged package differs from the staged files:\n' +
      `  only staged: ${onlyStaged.join(', ') || '-'}\n  only packed: ${onlyPacked.join(', ') || '-'}`
  );
}
const tarball = join(packDir, packed.filename);
console.log(
  `packed ${packed.name}@${packed.version}: ${packed.entryCount} files, ` +
    `${(packed.size / 1024 / 1024).toFixed(1)} MB -> ${tarball}`
);

// ---------------------------------------------------------------------------
// 4. Commit on top of the release branch.
//
// History stays linear: each release commit's parent is the previous tip, so
// any pinned commit SHA stays reachable. Unchanged contents get no commit.

let parent = '';
try {
  const tip = git(['ls-remote', '--heads', remote, BRANCH]).split('\t')[0];
  if (tip) {
    git(['fetch', '--quiet', '--no-tags', remote, `refs/heads/${BRANCH}`]);
    parent = tip;
  }
} catch (error) {
  if (push) throw error;
  console.warn(`could not read ${remote}; comparing against an empty branch (${error.message})`);
}

const index = join(mkdtempSync(join(tmpdir(), 'rive-nitro-v1-index-')), 'index');
const env = { ...process.env, GIT_INDEX_FILE: index };
git(['--work-tree', outDir, 'add', '--all', '--force', '.'], { env });
const tree = git(['write-tree'], { env });
const parentTree = parent ? git(['rev-parse', `${parent}^{tree}`]) : '';

const message = `release ${manifest.name}@${manifest.version} from ${sourceSha}`;
let status;
if (tree === parentTree) {
  status = `unchanged ${parent}`;
} else if (!push) {
  status = `would commit tree ${tree}`;
} else {
  const commit = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', message]);
  // Plain push: fast-forward only. A rewritten branch fails loudly.
  git(['push', '--quiet', remote, `${commit}:refs/heads/${BRANCH}`]);
  status = `pushed ${commit}`;
  const tag = `${manifest.name.replace('@', '').replace('/', '-')}@${manifest.version}+${shortSha}`;
  if (git(['ls-remote', '--tags', remote, `refs/tags/${tag}`])) {
    console.warn(`tag ${tag} already exists on ${remote}; leaving it`);
  } else {
    // Annotated tag object pushed directly, so no local tag ref is created.
    const tagObject = git(['mktag'], {
      input:
        `object ${commit}\ntype commit\ntag ${tag}\n` +
        `tagger ${git(['var', 'GIT_COMMITTER_IDENT'])}\n\n${message}\n`,
      stdio: ['pipe', 'pipe', 'inherit'],
    });
    git(['push', '--quiet', remote, `${tagObject}:refs/tags/${tag}`]);
    status += ` tag ${tag}`;
  }
}

console.log(`source ${sourceSha}`);
console.log(`staged in ${outDir}`);
console.log(`${BRANCH}  ${manifest.name}@${manifest.version}  ${status}`);
console.log(`install: "${manifest.name}": "github:${REPO_SLUG}#${BRANCH}"`);
if (!push) console.log('(dry run, nothing pushed)');
