import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const webRoot = path.resolve(import.meta.dir, '..');

function readWebFile(relativePath) {
  return readFileSync(path.join(webRoot, relativePath), 'utf8');
}

test('console setting route remains reachable for root users', () => {
  const appSource = readWebFile('src/App.jsx');

  expect(appSource).toContain("path='/console/setting'");
  expect(appSource).not.toContain(
    "path='/console/setting'\n          element={<Navigate to='/console' replace />}",
  );
  expect(appSource).toContain("path='/setting'");
});

test('sidebar admin links point to console routes instead of dead short paths', () => {
  const siderBarSource = readWebFile('src/components/layout/SiderBar.jsx');

  expect(siderBarSource).toContain("to: routerMap.user");
  expect(siderBarSource).toContain("to: routerMap.token");
  expect(siderBarSource).toContain("to: routerMap.log");
  expect(siderBarSource).toContain("to: routerMap.channel");
  expect(siderBarSource).toContain("to: routerMap.setting");
});
