'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const {
  compareVersions,
  parseInstallerVersion,
  describeInstaller,
  scanUpdateFolder,
  cleanupOldInstallers,
  installerHashPath,
  parseHashSidecar,
  inspectInstallerHash
} = require('../src/main/update-utils');
const { UpdateManager, SILENT_UPDATE_ARGS } = require('../src/main/updates');

test('version comparison follows semantic ordering', () => {
  assert.equal(compareVersions('1.1.6', '1.1.5'), 1);
  assert.equal(compareVersions('1.1.6', '1.1.6'), 0);
  assert.equal(compareVersions('1.0.9', '1.1.0'), -1);
  assert.equal(compareVersions('1.2', '1.1.9'), 1);
  assert.equal(compareVersions('garbage', '1.0.0'), -1);
});

test('installer names parse into versions', () => {
  assert.equal(parseInstallerVersion('C:\\updates\\OmniForge-Setup-1.2.3.exe'), '1.2.3');
  assert.equal(parseInstallerVersion('omniforge-setup-01.02.03.EXE'), '1.2.3');
  assert.equal(parseInstallerVersion('OmniForge-Setup-1.2.3 (1).exe'), '1.2.3');
  assert.equal(parseInstallerVersion('OmniForge-Setup-1.2.3 - Copy.exe'), '1.2.3');
  assert.equal(parseInstallerVersion('Other-App-Setup-1.2.3.exe'), null);
});

test('update folder scan chooses the newest installer', (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'omniforge-updates-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  fs.writeFileSync(path.join(folder, 'OmniForge-Setup-1.1.6.exe'), 'old');
  fs.writeFileSync(path.join(folder, 'OmniForge-Setup-1.1.7.exe'), 'new');
  fs.writeFileSync(path.join(folder, 'OmniForge-Setup-1.1.7 (1).exe'), 'duplicate download');
  fs.writeFileSync(path.join(folder, 'OmniForge-Setup-1.2.0.exe'), 'newest');
  fs.writeFileSync(path.join(folder, 'notes.txt'), 'ignore me');

  const result = scanUpdateFolder(folder, '1.1.6');
  assert.equal(result.exists, true);
  assert.equal(result.candidates.length, 4);
  assert.equal(result.latest.version, '1.2.0');
  assert.equal(result.newer, true);

  const current = scanUpdateFolder(folder, '1.2.0');
  assert.equal(current.newer, false);

  const missing = scanUpdateFolder(path.join(folder, 'does-not-exist'), '1.1.6');
  assert.equal(missing.exists, false);
  assert.equal(missing.newer, false);
});

test('cleanup removes installers for installed versions and preserves future builds', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'omniforge-cleanup-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const oldDirectory = path.join(folder, '1.1.6');
  const currentDirectory = path.join(folder, '1.1.7');
  const futureDirectory = path.join(folder, '1.1.8');
  fs.mkdirSync(oldDirectory);
  fs.mkdirSync(currentDirectory);
  fs.mkdirSync(futureDirectory);
  const oldInstaller = path.join(oldDirectory, 'OmniForge-Setup-1.1.6.exe');
  const currentInstaller = path.join(currentDirectory, 'OmniForge-Setup-1.1.7.exe');
  const futureInstaller = path.join(futureDirectory, 'OmniForge-Setup-1.1.8.exe');
  for (const installer of [oldInstaller, currentInstaller, futureInstaller]) {
    fs.writeFileSync(installer, 'installer');
    writeHashSidecar(installer);
  }
  fs.writeFileSync(`${oldInstaller}.part`, 'partial');
  fs.writeFileSync(path.join(folder, 'notes.txt'), 'keep');

  const removed = await cleanupOldInstallers(folder, '1.1.7');
  assert.deepEqual(removed.sort(), [oldInstaller, currentInstaller].sort());
  assert.equal(fs.existsSync(oldDirectory), false);
  assert.equal(fs.existsSync(currentDirectory), false);
  assert.equal(fs.existsSync(futureInstaller), true);
  assert.equal(fs.existsSync(installerHashPath(futureInstaller)), true);
  assert.equal(fs.existsSync(path.join(folder, 'notes.txt')), true);
});

test('the upgraded app removes the exact installer used for the update', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'omniforge-cleanup-marker-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const updateDirectory = path.join(folder, 'updates');
  const installer = path.join(folder, 'OmniForge-Setup-1.1.8.exe');
  fs.writeFileSync(installer, 'installer');
  writeHashSidecar(installer);
  const appPath = path.join(folder, 'OmniForge.exe');
  const makeManager = (version) => new UpdateManager(
    { isPackaged: true, getVersion: () => version, getPath: () => appPath },
    { get: () => ({ updateFolder: folder }) },
    {
      updateDirectory,
      openInstaller: async () => '',
      quit: () => {},
      quitDelayMs: 0
    }
  );

  const oldManager = makeManager('1.1.7');
  await oldManager.install(installer);
  assert.equal(fs.existsSync(path.join(updateDirectory, 'installer-cleanup.json')), true);
  await oldManager.cleanupInstalledInstallers();
  assert.equal(fs.existsSync(installer), true);

  const upgradedManager = makeManager('1.1.8');
  const removed = await upgradedManager.cleanupInstalledInstallers();
  assert.ok(removed.includes(installer));
  assert.equal(fs.existsSync(installer), false);
  assert.equal(fs.existsSync(installerHashPath(installer)), false);
  assert.equal(fs.existsSync(path.join(updateDirectory, 'installer-cleanup.json')), false);
});

function writeHashSidecar(installer, content = fs.readFileSync(installer)) {
  const hash = crypto.createHash('sha256').update(content).digest('hex');
  fs.writeFileSync(installerHashPath(installer), `${hash}  ${path.basename(installer)}\n`, 'utf8');
  return hash;
}

test('installer description rejects unrelated files and reports newer builds', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'omniforge-describe-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const installer = path.join(folder, 'OmniForge-Setup-1.1.8.exe');
  fs.writeFileSync(installer, 'installer');
  writeHashSidecar(installer);
  assert.throws(() => describeInstaller(path.join(folder, 'setup.exe')), /OmniForge-Setup/);

  const manager = new UpdateManager(
    { isPackaged: false, getVersion: () => '1.1.6' },
    { get: () => ({ updateFolder: folder }) }
  );
  const described = await manager.describe(installer);
  assert.equal(described.version, '1.1.8');
  assert.equal(described.currentVersion, '1.1.6');
  assert.equal(described.newer, true);
  assert.equal(described.hash.status, 'valid');
});

test('installer hash sidecars detect missing, malformed, mismatched, and valid files', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'omniforge-hash-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const installer = path.join(folder, 'OmniForge-Setup-1.1.8.exe');
  fs.writeFileSync(installer, 'installer bytes');
  const actual = crypto.createHash('sha256').update('installer bytes').digest('hex');

  assert.equal((await inspectInstallerHash(installer)).status, 'missing');
  fs.writeFileSync(installerHashPath(installer), 'not-a-hash', 'utf8');
  assert.equal((await inspectInstallerHash(installer)).status, 'malformed');
  fs.writeFileSync(installerHashPath(installer), `${'0'.repeat(64)}  ${path.basename(installer)}\n`, 'utf8');
  const mismatch = await inspectInstallerHash(installer);
  assert.equal(mismatch.status, 'mismatch');
  assert.equal(mismatch.actual, actual);
  fs.writeFileSync(installerHashPath(installer), `${actual}  ${path.basename(installer)}\n`, 'utf8');
  const valid = await inspectInstallerHash(installer);
  assert.equal(valid.status, 'valid');
  assert.equal(valid.expected, actual);
  assert.deepEqual(parseHashSidecar(`${actual}  ${path.basename(installer)}`, path.basename(installer)), { expected: actual, fileName: path.basename(installer) });
  assert.equal(parseHashSidecar(`${actual}  other.exe`, path.basename(installer)), null);
});

test('in-app install is rejected outside the packaged app', async () => {
  const manager = new UpdateManager(
    { isPackaged: false, getVersion: () => '1.1.6' },
    { get: () => ({ updateFolder: null }) }
  );
  await assert.rejects(() => manager.install('C:\\fake\\OmniForge-Setup-9.9.9.exe'), /installed app/);
});

test('packaged install hands the installer to the Windows shell', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'omniforge-install-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const installer = path.join(folder, 'OmniForge-Setup-1.1.8.exe');
  fs.writeFileSync(installer, 'installer');
  writeHashSidecar(installer);
  let openedPath = '';
  let openedArgs = null;
  let quitCalled = false;
  const manager = new UpdateManager(
    {
      isPackaged: true,
      getVersion: () => '1.1.7',
      getPath: () => path.join(folder, 'OmniForge.exe')
    },
    { get: () => ({ updateFolder: folder }) },
    {
      openInstaller: async (installerPath, args) => { openedPath = installerPath; openedArgs = args; return ''; },
      quit: () => { quitCalled = true; },
      quitDelayMs: 0
    }
  );

  const result = await manager.install(installer);
  assert.equal(result.started, true);
  assert.equal(result.version, '1.1.8');
  assert.equal(openedPath, installer);
  assert.deepEqual(openedArgs, ['--updated', '/S', '--force-run']);
  assert.deepEqual(openedArgs, [...SILENT_UPDATE_ARGS]);
  assert.equal(result.restartsAutomatically, true);
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(quitCalled, true);
});

test('packaged install reports a Windows launch failure', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'omniforge-install-error-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const installer = path.join(folder, 'OmniForge-Setup-1.1.8.exe');
  fs.writeFileSync(installer, 'installer');
  writeHashSidecar(installer);
  const manager = new UpdateManager(
    {
      isPackaged: true,
      getVersion: () => '1.1.7',
      getPath: () => path.join(folder, 'OmniForge.exe')
    },
    { get: () => ({ updateFolder: folder }) },
    { openInstaller: async () => 'Access denied.' }
  );

  await assert.rejects(() => manager.install(installer), /Access denied/);
});

test('packaged install never launches a mismatched or malformed installer', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'omniforge-install-hash-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const installer = path.join(folder, 'OmniForge-Setup-1.1.8.exe');
  fs.writeFileSync(installer, 'installer');
  let launched = false;
  const manager = new UpdateManager(
    { isPackaged: true, getVersion: () => '1.1.7', getPath: () => path.join(folder, 'OmniForge.exe') },
    { get: () => ({ updateFolder: folder }) },
    { openInstaller: async () => { launched = true; return ''; } }
  );

  fs.writeFileSync(installerHashPath(installer), `${'f'.repeat(64)}  ${path.basename(installer)}\n`, 'utf8');
  await assert.rejects(() => manager.install(installer), /does not match/);
  assert.equal(launched, false);

  fs.writeFileSync(installerHashPath(installer), 'bad sidecar', 'utf8');
  await assert.rejects(() => manager.install(installer), /malformed/);
  assert.equal(launched, false);
});

test('packaged install requires explicit consent for a missing sidecar', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'omniforge-install-missing-hash-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const installer = path.join(folder, 'OmniForge-Setup-1.1.8.exe');
  fs.writeFileSync(installer, 'installer');
  let launches = 0;
  const manager = new UpdateManager(
    { isPackaged: true, getVersion: () => '1.1.7', getPath: () => path.join(folder, 'OmniForge.exe') },
    { get: () => ({ updateFolder: folder }) },
    { openInstaller: async () => { launches += 1; return ''; }, quit: () => {}, quitDelayMs: 0 }
  );

  await assert.rejects(() => manager.install(installer), /No SHA-256 sidecar/);
  assert.equal(launches, 0);
  const result = await manager.install(installer, { allowMissingHash: true });
  assert.equal(result.started, true);
  assert.equal(result.hashStatus, 'missing');
  assert.equal(launches, 1);
});

test('installer keeps shortcuts and taskbar pins when installing over an existing copy', () => {
  // electron-builder only passes --keep-shortcuts to the old uninstaller on a manual reinstall when the
  // install folder cannot be changed; otherwise it deletes and unpins the Start menu and taskbar shortcuts.
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.equal(pkg.build.nsis.allowToChangeInstallationDirectory, false);
  assert.equal(pkg.build.nsis.oneClick, false);
  assert.equal(pkg.build.appId, 'com.omniforge.desktop');
  const main = fs.readFileSync(path.join(__dirname, '..', 'src', 'main', 'index.js'), 'utf8');
  assert.match(main, /app\.setAppUserModelId\('com\.omniforge\.desktop'\)/);
});
