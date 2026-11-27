"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var rive_gen_types_exports = {};
__export(rive_gen_types_exports, {
  SCHEMA_VERSION: () => SCHEMA_VERSION,
  assetsRecord: () => assetsRecord,
  classifyAsset: () => classifyAsset,
  collectEnums: () => collectEnums,
  createAssetCollector: () => createAssetCollector,
  enumPropTypeString: () => enumPropTypeString,
  extractSchema: () => extractSchema,
  nameMap: () => nameMap,
  propertyTypeString: () => propertyTypeString,
  quoteKey: () => quoteKey,
  runCli: () => runCli,
  schemaBody: () => schemaBody,
  setupWasmShims: () => setupWasmShims,
  strLit: () => strLit,
  unionRecord: () => unionRecord,
  viewModelRefTypeString: () => viewModelRefTypeString,
  vmRecord: () => vmRecord
});
module.exports = __toCommonJS(rive_gen_types_exports);
var import_fs = require("fs");
var import_path = require("path");
var import_url = require("url");
const import_meta = {};
function setupWasmShims() {
  globalThis.document = {
    createElement: () => ({ getContext: () => null })
  };
  globalThis.Image = class {
  };
  console.log = (...args) => process.stderr.write(args.join(" ") + "\n");
  console.warn = (...args) => process.stderr.write(args.join(" ") + "\n");
}
function classifyAsset(asset, embeddedByteCount) {
  if (embeddedByteCount > 0) return null;
  const kind = asset.isImage ? "image" : asset.isFont ? "font" : asset.isAudio ? "audio" : null;
  if (!kind) return null;
  const unique = asset.uniqueFilename ?? "";
  const ext = asset.fileExtension ?? "";
  const id = ext && unique.endsWith(`.${ext}`) ? unique.slice(0, -(ext.length + 1)) : unique || (asset.name ?? "");
  return id ? { id, kind } : null;
}
let runtimeReady = null;
async function getRuntime() {
  if (!runtimeReady) {
    runtimeReady = (async () => {
      let riveCanvas;
      try {
        riveCanvas = await import("@rive-app/canvas");
      } catch {
        throw new Error(
          "rive-gen-types needs '@rive-app/canvas' to inspect .riv files.\nInstall it as a devDependency:\n  yarn add -D @rive-app/canvas   (or npm install -D @rive-app/canvas)"
        );
      }
      const mod = riveCanvas.default ?? riveCanvas;
      return mod.RuntimeLoader.awaitInstance();
    })();
  }
  return runtimeReady;
}
const LOAD_TIMEOUT_MS = 3e4;
async function extractSchema(input) {
  let bytes;
  if (input.startsWith("http://") || input.startsWith("https://")) {
    const res = await fetch(input);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${input}`);
    bytes = new Uint8Array(await res.arrayBuffer());
  } else {
    bytes = new Uint8Array((0, import_fs.readFileSync)(input));
  }
  const runtime = await getRuntime();
  const { assetLoader, assets } = createAssetCollector(runtime);
  let timer;
  const riveFile = await Promise.race([
    runtime.load(bytes, assetLoader, false),
    new Promise((_, reject) => {
      timer = setTimeout(
        () => reject(new Error(`load() timed out after ${LOAD_TIMEOUT_MS}ms`)),
        LOAD_TIMEOUT_MS
      );
    })
  ]).finally(() => clearTimeout(timer));
  if (!riveFile) {
    throw new Error("not a valid .riv file (load() returned null)");
  }
  const artboards = [];
  const stateMachines = nameMap();
  for (let i = 0; i < riveFile.artboardCount(); i++) {
    const artboard = riveFile.artboardByIndex(i);
    artboards.push(artboard.name);
    const sms = [];
    for (let j = 0; j < artboard.stateMachineCount(); j++) {
      sms.push(artboard.stateMachineByIndex(j).name);
    }
    stateMachines[artboard.name] = sms;
  }
  const enums = collectEnums(riveFile);
  const viewModels = nameMap();
  const vmCount = riveFile.viewModelCount();
  for (let i = 0; i < vmCount; i++) {
    const vm = riveFile.viewModelByIndex(i);
    const properties = vm.getProperties();
    const inst = vm.instance?.();
    const props = nameMap();
    for (const p of properties) {
      if (p.type === "viewModel") {
        props[p.name] = viewModelRefTypeString(inst, p.name);
      } else if (p.type === "enumType") {
        props[p.name] = enumPropTypeString(p, enums);
      } else {
        props[p.name] = propertyTypeString(p.type);
      }
    }
    viewModels[vm.name] = props;
  }
  return {
    artboards,
    defaultArtboard: artboards[0] ?? "",
    stateMachines,
    enums,
    viewModels,
    referencedAssets: assets
  };
}
const IDENTIFIER_RE = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;
const needsQuote = (s) => !IDENTIFIER_RE.test(s);
const escapeLiteral = (s) => JSON.stringify(s).slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'");
const strLit = (s) => `'${escapeLiteral(s)}'`;
const quoteKey = (s, forceQuote) => forceQuote || needsQuote(s) ? strLit(s) : s;
function unionRecord(record) {
  const keys = Object.keys(record);
  const force = keys.some(needsQuote);
  return Object.entries(record).map(([key, values]) => {
    const union = values.length ? values.map(strLit).join(" | ") : "never";
    return `    ${quoteKey(key, force)}: ${union};`;
  }).join("\n");
}
function vmRecord(viewModels) {
  const vmKeys = Object.keys(viewModels);
  const forceVmKeys = vmKeys.some(needsQuote);
  return Object.entries(viewModels).map(([vmName, props]) => {
    const propKeys = Object.keys(props);
    const forcePropKeys = propKeys.some(needsQuote);
    const propLines = Object.entries(props).map(
      ([propName, propType]) => `      ${quoteKey(propName, forcePropKeys)}: ${strLit(propType)};`
    ).join("\n");
    return `    ${quoteKey(vmName, forceVmKeys)}: {
${propLines}
    };`;
  }).join("\n");
}
function createAssetCollector(runtime) {
  const assets = nameMap();
  const assetLoader = new runtime.CustomFileAssetLoader({
    loadContents: (asset, embeddedBytes) => {
      const classified = classifyAsset(asset ?? {}, embeddedBytes?.length ?? 0);
      if (classified) assets[classified.id] = classified.kind;
      return true;
    }
  });
  return { assetLoader, assets };
}
function assetsRecord(assets) {
  const keys = Object.keys(assets);
  const force = keys.some(needsQuote);
  return Object.entries(assets).map(([id, kind]) => `    ${quoteKey(id, force)}: ${strLit(kind)};`).join("\n");
}
const SCHEMA_VERSION = 1;
function schemaBody(schema) {
  const enumSection = Object.keys(schema.enums).length > 0 ? `
  enums: {
${unionRecord(schema.enums)}
  };` : "\n  enums: {};";
  const vmSection = Object.keys(schema.viewModels).length > 0 ? `
  viewModels: {
${vmRecord(schema.viewModels)}
  };` : "\n  viewModels: {};";
  const assetSection = Object.keys(schema.referencedAssets).length > 0 ? `
  referencedAssets: {
${assetsRecord(schema.referencedAssets)}
  };` : "\n  referencedAssets: {};";
  return `  schemaVersion: ${SCHEMA_VERSION};
  artboards: ${schema.artboards.map(strLit).join(" | ")};
  defaultArtboard: ${strLit(schema.defaultArtboard)};
  stateMachines: {
${unionRecord(schema.stateMachines)}
  };${enumSection}${vmSection}${assetSection}`;
}
function dtsContent(input, schema) {
  return `// Generated by rive-gen-types \u2014 do not edit manually. @generated
/* eslint-disable */
// Source: ${(0, import_path.basename)(input)}
import type { RiveFileSource } from '@rive-app/react-native';
declare const asset: RiveFileSource<{
${schemaBody(schema)}
}>;
export default asset;
`;
}
function standaloneContent(input, typeName, schema) {
  return `// Generated by rive-gen-types \u2014 do not edit manually.
// Source: ${input}

// A plain object type, not an intersection with RiveFileSchema: the base's
// index signatures would make every artboard, view model and enum name valid.
export type ${typeName} = {
${schemaBody(schema)}
};
`;
}
async function generate(input, outPath, mode, typeName) {
  const schema = await extractSchema(input);
  if (!schema.artboards?.length) {
    throw new Error(`No artboards found in ${input}.`);
  }
  const content = mode === "dts" ? dtsContent(input, schema) : standaloneContent(input, typeName, schema);
  (0, import_fs.mkdirSync)((0, import_path.dirname)(outPath), { recursive: true });
  (0, import_fs.writeFileSync)(outPath, content, "utf8");
  process.stdout.write(`Written: ${outPath}
`);
}
function findRivFiles(dir) {
  const results = [];
  for (const entry of (0, import_fs.readdirSync)(dir)) {
    const full = (0, import_path.resolve)(dir, entry);
    if ((0, import_fs.statSync)(full).isDirectory()) {
      results.push(...findRivFiles(full));
    } else if ((0, import_path.extname)(entry) === ".riv") {
      results.push(full);
    }
  }
  return results;
}
function viewModelRefTypeString(defaultInstance, propName) {
  try {
    const refName = defaultInstance?.viewModel?.(propName)?.getViewModelName?.();
    return refName ? `viewModel:${refName}` : "viewModel";
  } catch {
    return "viewModel";
  }
}
function nameMap() {
  return /* @__PURE__ */ Object.create(null);
}
function collectEnums(riveFile) {
  const enums = nameMap();
  for (const e of riveFile.enums?.() ?? []) {
    if (e.name) enums[e.name] = e.values;
  }
  return enums;
}
function propertyTypeString(runtimeType) {
  return runtimeType === "image" ? "assetImage" : runtimeType;
}
function enumPropTypeString(prop, enums) {
  return prop.enumName && Object.hasOwn(enums, prop.enumName) ? `enum:${prop.enumName}` : "enum";
}
async function main() {
  setupWasmShims();
  const args = process.argv.slice(2);
  if (args[0] === "--all") {
    const dir = args[1];
    if (!dir) {
      process.stderr.write("Usage: rive-gen-types --all <directory>\n");
      process.exit(1);
    }
    const files = findRivFiles((0, import_path.resolve)(process.cwd(), dir));
    if (!files.length) {
      process.stderr.write(`No .riv files found in ${dir}
`);
      process.exit(1);
    }
    const failures = [];
    for (const file of files) {
      try {
        await generate(file, `${file}.d.ts`, "dts");
      } catch (err) {
        failures.push(file);
        process.stderr.write(
          `Failed: ${file}: ${err instanceof Error ? err.message : String(err)}
`
        );
      }
    }
    if (failures.length) {
      process.stderr.write(
        `${failures.length}/${files.length} file(s) failed.
`
      );
      process.exit(1);
    }
    return;
  }
  if (!args.length || args[0].startsWith("--")) {
    process.stderr.write(
      "Usage:\n  rive-gen-types <path>                       # writes <file>.riv.d.ts\n  rive-gen-types <path-or-url> --out <out.ts> # standalone schema .ts (required for URLs)\n  rive-gen-types --all <directory>            # all .riv files in dir\n"
    );
    process.exit(1);
  }
  const input = args[0];
  const outIdx = args.indexOf("--out");
  if (outIdx !== -1) {
    const outArg = args[outIdx + 1];
    if (!outArg || outArg.startsWith("--")) {
      process.stderr.write("Error: --out requires an output path.\n");
      process.exit(1);
    }
    const nameIdx = args.indexOf("--name");
    const nameArg = nameIdx !== -1 ? args[nameIdx + 1] : void 0;
    if (nameIdx !== -1 && (!nameArg || nameArg.startsWith("--"))) {
      process.stderr.write("Error: --name requires a type name.\n");
      process.exit(1);
    }
    const outPath = (0, import_path.resolve)(process.cwd(), outArg);
    const baseName = (0, import_path.basename)(input, ".riv").replace(/[^a-zA-Z0-9]/g, "_");
    const typeName = nameArg ?? baseName.charAt(0).toUpperCase() + baseName.slice(1) + "Schema";
    await generate(input, outPath, "standalone", typeName);
  } else {
    if (input.startsWith("http://") || input.startsWith("https://")) {
      process.stderr.write(
        `Error: URL inputs require --out to specify the output path.
  Example: rive-gen-types ${input} --out ./assets/file.riv.d.ts
`
      );
      process.exit(1);
    }
    const absInput = (0, import_path.resolve)(process.cwd(), input);
    await generate(input, `${absInput}.d.ts`, "dts");
  }
}
const isMain = import_meta.main || process.argv[1] != null && import_meta.url === (0, import_url.pathToFileURL)(process.argv[1]).href;
function runCli() {
  return main();
}
if (isMain) {
  main().catch((err) => {
    process.stderr.write(err.message + "\n");
    process.exit(1);
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SCHEMA_VERSION,
  assetsRecord,
  classifyAsset,
  collectEnums,
  createAssetCollector,
  enumPropTypeString,
  extractSchema,
  nameMap,
  propertyTypeString,
  quoteKey,
  runCli,
  schemaBody,
  setupWasmShims,
  strLit,
  unionRecord,
  viewModelRefTypeString,
  vmRecord
});
