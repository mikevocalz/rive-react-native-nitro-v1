import { test } from 'node:test';
import { existsSync, readFileSync } from 'fs';
import { createRequire } from 'module';
import { dirname, resolve } from 'path';

const ROOT = resolve(import.meta.dirname, '../..');
const BACKPORT = resolve(ROOT, 'apple/objc/LibcxxExceptionPtrBackport.mm');

// margelo/nitro#1824 replaced these `std::make_exception_ptr` calls with
// throw + `std::current_exception()`. It landed in 0.37.2 on main; the V1
// nightlies this port pins do not have it yet, so the check reads the
// installed headers instead of comparing a version range.
const HEADERS = [
  'native/apple/include/NitroModules/RuntimeError.hpp',
  'native/cpp/include/NitroModules/Promise.hpp',
];
const UNFIXED_CALL = /std::make_exception_ptr\(\s*std::runtime_error/;

test('libc++ exception_ptr backport is removed once Nitro ships the fix', () => {
  const require = createRequire(resolve(ROOT, 'package.json'));
  const nitroCore = dirname(require.resolve('nitro-core/package.json'));
  const unfixed = HEADERS.filter((header) =>
    UNFIXED_CALL.test(readFileSync(resolve(nitroCore, header), 'utf8'))
  );
  if (unfixed.length === 0 && existsSync(BACKPORT)) {
    throw new Error(
      'The installed nitro-core includes margelo/nitro#1824: delete apple/objc/LibcxxExceptionPtrBackport.mm, its README note and this test'
    );
  }
});
