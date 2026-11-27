import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const ROOT = join(__dirname, '..');
const COMPONENT_FILES = [
  'nitrogen/generated/apple/c++/views/HybridRiveViewComponent.cpp',
  'nitrogen/generated/android/c++/views/HybridRiveViewComponent.cpp',
].map((file) => join(ROOT, file));

const HELPER_MARKER = 'fromRawValueAcceptingNull';

// Fabric's prop diff sends `null` (not `undefined`) when a prop is removed,
// but Nitro's JSIConverter for optionals only maps `undefined` to an empty
// optional, so clearing an optional prop throws e.g. "RiveView.artboardName:
// Value is null, expected a String". Treat null like undefined for optional
// props. Nitro V1 (nightly.138) still behaves this way.
// Remove once fixed upstream: https://github.com/mrousavy/nitro/issues/1184
const HELPER = `
namespace {

  // Added by scripts/nitrogen-postprocess.ts: an optional prop set to \`null\`
  // (how Fabric clears a removed prop) converts like \`undefined\`.
  template <typename T>
  margelo::nitro::ReactProp<T> ${HELPER_MARKER}(const char* viewName, const char* propName,
                                                  const facebook::react::RawProps& rawProps,
                                                  const margelo::nitro::ReactProp<T>& previousProp) {
    const facebook::react::RawValue* rawValue = rawProps.at(propName);
    if (rawValue != nullptr) {
      auto [runtime, value] = static_cast<std::pair<facebook::jsi::Runtime*, facebook::jsi::Value>>(*rawValue);
      if (value.isNull()) {
        T converted = margelo::nitro::JSIConverter<T>::fromJSI(*runtime, facebook::jsi::Value::undefined());
        margelo::nitro::JSICache& cache = margelo::nitro::JSICache::getOrCreateCache(*runtime);
        return margelo::nitro::ReactProp<T>(std::move(converted), cache.makeShared(facebook::jsi::Value::null()));
      }
    }
    return margelo::nitro::ReactProp<T>::fromRawValue(viewName, propName, rawProps, previousProp);
  }

} // namespace
`;

function acceptNullForOptionalProps(file: string): void {
  if (!existsSync(file)) {
    console.warn(`${file} not found, skipping`);
    return;
  }
  const content = readFileSync(file, 'utf-8');
  if (content.includes(HELPER_MARKER)) {
    console.log(`${file} already accepts null props`);
    return;
  }
  const includeAnchor = '#include <NitroModules/ReactProp.hpp>\n';
  if (!content.includes(includeAnchor)) {
    throw new Error(`${file}: missing ${includeAnchor.trim()}`);
  }
  let replaced = 0;
  // Optional prop types: swift::Optional<...> (Apple), std::optional<...>,
  // and jni::global_ref/alias_ref<JOptional<...>> (Android).
  const pattern =
    /nitro::ReactProp<((?:swift::Optional<|std::optional<|jni::(?:global_ref|alias_ref)<JOptional<).*?)>::fromRawValue\(/g;
  const body = content.replace(pattern, (_match: string, type: string) => {
    replaced++;
    return `${HELPER_MARKER}<${type}>(`;
  });
  if (replaced === 0) {
    throw new Error(`${file}: no optional props matched`);
  }
  writeFileSync(file, body.replace(includeAnchor, includeAnchor + HELPER));
  console.log(`${file}: ${replaced} optional props accept null`);
}

for (const file of COMPONENT_FILES) {
  acceptNullForOptionalProps(file);
}
