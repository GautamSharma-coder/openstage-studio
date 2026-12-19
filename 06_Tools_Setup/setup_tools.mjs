#!/usr/bin/env node
/**
 * One-Click Tooling Setup & Doctor (Zero npm dependencies!)
 * Sets up:
 *   1. System Doctor     (--doctor)      Checks Node, FFmpeg, Git, Python/uv, yt-dlp, etc.
 *   2. Brand Fonts       (--fonts)       Downloads Space Grotesk, Inter, JetBrains Mono (OFL)
 *   3. Lemo-Opuscar      (--lemo)        Clones & installs github.com/lemomo-ai/lemo-opuscar
 *   4. TTS & Whisper     (--tts)         Sets up edge-tts, kokoro-onnx, faster-whisper (+ venv)
 *   5. HyperFrames CLI   (--hyperframes) Installs hyperframes CLI + headless browser ensure
 *   6. Music Tier (opt)  (--music-tier)  Adds numba for Lemo-Opuscar procedural audio
 *
 * Usage:
 *   node setup_tools.mjs                    # Install/verify core stack (doctor + fonts + lemo + tts + hyperframes)
 *   node setup_tools.mjs --doctor           # Health-check only (no changes)
 *   node setup_tools.mjs --lemo --tts       # Install only selected tools
 *   node setup_tools.mjs --hyperframes      # Install/verify HyperFrames CLI + browser
 *   node setup_tools.mjs --fonts            # Download open-source brand fonts into 01_Brand_Kit/Fonts/
 *   node setup_tools.mjs --lemo-dir <path>  # Custom install path for Lemo-Opuscar (default: ~/lemo-opuscar)
 *   node setup_tools.mjs --help             # Show help
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KIT_ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(`
OpenStage — Full-Stack Tooling Setup & Doctor
----------------------------------------------
Sets up Lemo-Opuscar, TTS (Edge-TTS + Kokoro-ONNX + Faster-Whisper),
HyperFrames CLI + headless browser, and open-source Brand Fonts (OFL).

Options:
  --all              Run full setup: doctor, fonts, lemo, tts, hyperframes (default)
  --doctor           Check installed tools & print missing install hints (read-only)
  --fonts            Download Space Grotesk, Inter & JetBrains Mono into 01_Brand_Kit/Fonts/
  --lemo             Clone/update Lemo-Opuscar + install Node/Playwright/Python core tier
  --tts              Install edge-tts, kokoro-onnx, faster-whisper & av<19 (plus voice models)
  --hyperframes      Install HyperFrames CLI globally + ensure headless Chromium
  --music-tier       Also install Lemo-Opuscar music tier (numba)
  --lemo-dir <path>  Custom Lemo-Opuscar path (default: LEMO_OPUSCAR_HOME or ~/lemo-opuscar)
  --help, -h         Show this message
`);
  process.exit(0);
}

const lemoIdx = args.indexOf('--lemo-dir');
const LEMO_DIR = lemoIdx !== -1 && args[lemoIdx + 1]
  ? path.resolve(args[lemoIdx + 1])
  : (process.env.LEMO_OPUSCAR_HOME || path.join(os.homedir(), 'lemo-opuscar'));

const ONLY_DOCTOR = args.includes('--doctor') && !args.some((a) => ['--all','--fonts','--lemo','--tts','--hyperframes'].includes(a));
const selected = ['--fonts', '--lemo', '--tts', '--hyperframes'].filter((f) => args.includes(f));
const RUN_ALL = args.includes('--all') || (!ONLY_DOCTOR && selected.length === 0);
const RUN = {
  doctor: true,
  fonts: RUN_ALL || args.includes('--fonts'),
  lemo: RUN_ALL || args.includes('--lemo'),
  tts: RUN_ALL || args.includes('--tts'),
  hyperframes: RUN_ALL || args.includes('--hyperframes'),
  musicTier: args.includes('--music-tier')
};

const IS_WIN = process.platform === 'win32';
const NPM_BIN = IS_WIN ? 'npm.cmd' : 'npm';
const NPX_BIN = IS_WIN ? 'npx.cmd' : 'npx';

function probe(cmd, probeArgs = ['--version']) {
  const res = IS_WIN && /\.(cmd|bat)$/i.test(cmd)
    ? spawnSync('cmd.exe', ['/d', '/c', cmd, ...probeArgs], { encoding: 'utf8' })
    : spawnSync(cmd, probeArgs, { encoding: 'utf8' });
  if (res.error || res.status !== 0) return null;
  const line = `${res.stdout || ''}${res.stderr || ''}`.trim().split(/\r?\n/)[0] || 'ok';
  return line;
}

function getPythonInVenv(venvDir) {
  const candidates = IS_WIN
    ? [path.join(venvDir, 'Scripts', 'python.exe')]
    : [path.join(venvDir, 'bin', 'python')];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function findSystemPython311() {
  for (const bin of ['python3.12', 'python3.13', 'python3.11', 'python3', 'python']) {
    const res = spawnSync(bin, ['-c', 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}"); sys.exit(0 if sys.version_info >= (3,11) else 1)'], { encoding: 'utf8' });
    if (res.status === 0) return { bin, ver: (res.stdout || '').trim() };
  }
  return null;
}

function findGitBash() {
  if (!IS_WIN) return 'sh';
  const candidates = [
    'C:\\Program Files\\Git\\bin\\bash.exe',
    'C:\\Program Files\\Git\\usr\\bin\\sh.exe',
    'C:\\Program Files (x86)\\Git\\bin\\bash.exe'
  ];
  return candidates.find((p) => fs.existsSync(p)) || (probe('bash', ['--version']) ? 'bash' : null);
}

function runInherit(cmd, cmdArgs, cwd = KIT_ROOT) {
  const res = IS_WIN && /\.(cmd|bat)$/i.test(cmd)
    ? spawnSync('cmd.exe', ['/d', '/c', cmd, ...cmdArgs], { cwd, stdio: 'inherit' })
    : spawnSync(cmd, cmdArgs, { cwd, stdio: 'inherit' });
  if (res.status !== 0) throw new Error(`Command failed (${res.status}): ${cmd} ${cmdArgs.join(' ')}`);
}

// ============================================================
// 1. SYSTEM DOCTOR
// ============================================================
function runDoctor() {
  console.log('\n=== [Doctor] Checking Studio Toolchain ===');
  const nodeVer = process.versions.node;
  const [nMaj, nMin] = nodeVer.split('.').map(Number);
  const hasNode22_19 = nMaj > 22 || (nMaj === 22 && nMin >= 19);

  const checks = [
    { name: 'Node.js (18+ / 22.19+ for HyperFrames)', ok: nMaj >= 18, info: `v${nodeVer}${hasNode22_19 ? '' : ' (upgrade to 22.19+ for HyperFrames)'}`, fix: 'winget install OpenJS.NodeJS.LTS  |  brew install node' },
    { name: 'npm', ok: !!probe(NPM_BIN), info: probe(NPM_BIN) || 'missing', fix: 'Bundled with Node.js' },
    { name: 'git', ok: !!probe('git'), info: probe('git') || 'missing', fix: 'winget install Git.Git  |  brew install git' },
    { name: 'FFmpeg', ok: !!probe('ffmpeg', ['-version']), info: (probe('ffmpeg', ['-version']) || 'missing').slice(0, 48), fix: 'winget install Gyan.FFmpeg  |  brew install ffmpeg' },
    { name: 'ffprobe', ok: !!probe('ffprobe', ['-version']), info: (probe('ffprobe', ['-version']) || 'missing').slice(0, 48), fix: 'Bundled with FFmpeg' },
    { name: 'yt-dlp (optional ref analysis)', ok: !!probe('yt-dlp'), info: probe('yt-dlp') || 'not installed', fix: 'winget install yt-dlp.yt-dlp  |  brew install yt-dlp' },
    { name: 'uv (fast Python venv manager)', ok: !!probe('uv'), info: probe('uv') || 'not installed', fix: 'powershell -c "irm https://astral.sh/uv/install.ps1 | iex"  |  brew install uv' },
    { name: 'Python 3.11+ (Kokoro needs 3.11-3.13)', ok: !!findSystemPython311(), info: findSystemPython311()?.ver || 'not found', fix: 'winget install Python.Python.3.12  |  brew install python@3.12' },
    { name: `Lemo-Opuscar (${LEMO_DIR})`, ok: fs.existsSync(path.join(LEMO_DIR, 'AGENTS.md')), info: fs.existsSync(path.join(LEMO_DIR, 'AGENTS.md')) ? 'installed' : 'not installed yet', fix: 'Run with --lemo' },
    { name: 'HyperFrames CLI', ok: !!probe('hyperframes', ['--version']), info: probe('hyperframes', ['--version']) || 'not installed globally', fix: 'Run with --hyperframes' }
  ];

  // Check TTS python packages in Lemo .venv or local .venv_tts
  const ttsVenvPy = getPythonInVenv(path.join(LEMO_DIR, '.venv')) || getPythonInVenv(path.join(__dirname, '.venv_tts'));
  if (ttsVenvPy) {
    for (const pkg of ['edge_tts', 'kokoro_onnx', 'faster_whisper']) {
      const ok = spawnSync(ttsVenvPy, ['-c', `import ${pkg}`], { stdio: 'ignore' }).status === 0;
      checks.push({ name: `Python TTS: ${pkg}`, ok, info: ok ? 'installed' : 'missing', fix: 'Run with --tts' });
    }
  } else {
    checks.push({ name: 'Python TTS venv (edge-tts, kokoro, whisper)', ok: false, info: 'not created yet', fix: 'Run with --tts' });
  }

  for (const c of checks) {
    const icon = c.ok ? '[OK]  ' : '[MISS]';
    console.log(`  ${icon} ${c.name.padEnd(44)} ${c.info}`);
    if (!c.ok) console.log(`         -> Fix: ${c.fix}`);
  }
}

// ============================================================
// 2. BRAND FONTS (Google Fonts / SIL OFL 1.1)
// ============================================================
async function downloadFile(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': 'TechStudioSetup/1.0' }, redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(dest));
}

async function runFonts() {
  console.log('\n=== [1/4] Downloading Open-Source Brand Fonts (SIL OFL 1.1) ===');
  const fontsDir = path.join(KIT_ROOT, '01_Brand_Kit', 'Fonts');
  fs.mkdirSync(fontsDir, { recursive: true });

  const fonts = [
    { file: 'SpaceGrotesk-Variable.ttf', url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/spacegrotesk/SpaceGrotesk%5Bwght%5D.ttf' },
    { file: 'Inter-Variable.ttf', url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf' },
    { file: 'JetBrainsMono-Variable.ttf', url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf' },
    { file: 'Anton-Regular.ttf', url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/anton/Anton-Regular.ttf' }
  ];

  for (const f of fonts) {
    const dest = path.join(fontsDir, f.file);
    if (fs.existsSync(dest)) {
      console.log(`  [SKIP] ${f.file} (already present)`);
      continue;
    }
    try {
      await downloadFile(f.url, dest);
      console.log(`  [OK]   ${f.file}`);
    } catch (err) {
      console.log(`  [WARN] ${f.file} failed: ${err.message}`);
    }
  }
}

// ============================================================
// 3. LEMO-OPUSCAR (github.com/lemomo-ai/lemo-opuscar)
// ============================================================
async function runLemo({ includeVoice = false, includeMusic = false } = {}) {
  console.log(`\n=== [2/4] Setting Up Lemo-Opuscar (${LEMO_DIR}) ===`);
  if (!probe('git')) {
    console.log('  [WARN] git is required to clone Lemo-Opuscar. Install git and re-run --lemo.');
    return;
  }

  const REPO = process.env.LEMO_OPUSCAR_REPO || 'https://github.com/lemomo-ai/lemo-opuscar.git';
  const isLib = fs.existsSync(path.join(LEMO_DIR, 'AGENTS.md')) && fs.existsSync(path.join(LEMO_DIR, 'core', 'render'));
  if (!isLib) {
    console.log(`  Cloning sparse Lemo-Opuscar style library into ${LEMO_DIR}...`);
    runInherit('git', ['clone', '--depth', '1', '--filter=blob:none', '--sparse', '--branch', 'main', REPO, LEMO_DIR]);
    execFileSync('git', ['sparse-checkout', 'set', '--no-cone', '/*', '!/styles/*/demo/', '!/styleboard/', '!/docs/readme/', '!/docs/cover.jpg', '!/styles/*/poster.jpg'], { cwd: LEMO_DIR, stdio: 'inherit' });
    execFileSync('git', ['config', 'lemo.managed', 'true'], { cwd: LEMO_DIR, stdio: 'inherit' });
  } else {
    console.log('  [OK]   Lemo-Opuscar library already present.');
  }

  // Install Node deps & Chromium headless shell
  console.log('  Installing Lemo-Opuscar Node packages & Chromium headless shell...');
  runInherit(NPM_BIN, ['install', '--no-audit', '--no-fund', '--loglevel=error'], LEMO_DIR);
  runInherit('node', ['node_modules/playwright-core/cli.js', 'install', 'chromium-headless-shell'], LEMO_DIR);

  // Python venv (prefers uv for automatic Python 3.12 management)
  const venvDir = path.join(LEMO_DIR, '.venv');
  let venvPy = getPythonInVenv(venvDir);
  if (!venvPy) {
    if (probe('uv')) {
      console.log('  Creating .venv with Python 3.12 via uv...');
      runInherit('uv', ['venv', '--python', '3.12', '.venv'], LEMO_DIR);
    } else {
      const sysPy = findSystemPython311();
      if (!sysPy) {
        console.log('  [WARN] Python 3.11+ or uv not found. Install uv or Python 3.12 and re-run --lemo.');
        return;
      }
      console.log(`  Creating .venv using ${sysPy.bin} (${sysPy.ver})...`);
      runInherit(sysPy.bin, ['-m', 'venv', '.venv'], LEMO_DIR);
    }
    venvPy = getPythonInVenv(venvDir);
  }

  const installReq = (reqFile) => {
    const full = path.join(LEMO_DIR, reqFile);
    if (!fs.existsSync(full)) return;
    if (probe('uv')) runInherit('uv', ['pip', 'install', '--python', venvPy, '-r', full], LEMO_DIR);
    else runInherit(venvPy, ['-m', 'pip', 'install', '--disable-pip-version-check', '-r', full], LEMO_DIR);
  };

  console.log('  Installing Python core tier (numpy, scipy, soundfile, soxr, pillow, fonttools)...');
  installReq('requirements.txt');
  if (includeVoice) {
    console.log('  Installing Python voice tier (kokoro-onnx, edge-tts, faster-whisper, av<19)...');
    installReq('requirements-voice.txt');
    const bash = findGitBash();
    const modelOk = fs.existsSync(path.join(LEMO_DIR, 'core/tts/kokoro-v1.0.onnx')) && fs.existsSync(path.join(LEMO_DIR, 'core/tts/voices-v1.0.bin'));
    if (!modelOk && bash && fs.existsSync(path.join(LEMO_DIR, 'tools/fetch.sh'))) {
      console.log('  Fetching Kokoro offline voice models...');
      runInherit(bash, ['tools/fetch.sh', 'voice'], LEMO_DIR);
    }
  }
  if (includeMusic) {
    console.log('  Installing Python music tier (numba)...');
    installReq('requirements-music.txt');
  }
  console.log('  [OK]   Lemo-Opuscar ready!');
}

// ============================================================
// 4. TTS & WHISPER (Edge-TTS + Kokoro-ONNX + Faster-Whisper)
// ============================================================
async function runTts() {
  console.log('\n=== [3/4] Setting Up Local TTS & Transcription (Edge-TTS / Kokoro / Whisper) ===');
  const lemoVenvDir = path.join(LEMO_DIR, '.venv');
  const localVenvDir = path.join(__dirname, '.venv_tts');
  const venvDir = fs.existsSync(lemoVenvDir) ? lemoVenvDir : localVenvDir;
  let venvPy = getPythonInVenv(venvDir);

  if (!venvPy) {
    if (probe('uv')) {
      console.log(`  Creating dedicated TTS venv (${venvDir}) with Python 3.12 via uv...`);
      runInherit('uv', ['venv', '--python', '3.12', venvDir]);
    } else {
      const sysPy = findSystemPython311();
      if (!sysPy) {
        console.log('  [WARN] Python 3.11+ or uv not found. Install Python 3.12 or uv and re-run --tts.');
        return;
      }
      console.log(`  Creating dedicated TTS venv (${venvDir}) using ${sysPy.bin}...`);
      runInherit(sysPy.bin, ['-m', 'venv', venvDir]);
    }
    venvPy = getPythonInVenv(venvDir);
  } else {
    console.log(`  Reusing existing Python venv: ${venvDir}`);
  }

  const pkgs = ['edge-tts', 'kokoro-onnx', 'soundfile', 'faster-whisper', 'av<19'];
  console.log(`  Installing: ${pkgs.join(', ')}`);
  if (probe('uv')) runInherit('uv', ['pip', 'install', '--python', venvPy, ...pkgs]);
  else runInherit(venvPy, ['-m', 'pip', 'install', '--disable-pip-version-check', ...pkgs]);

  // Fetch Kokoro models if Lemo-Opuscar is installed and models are missing
  if (fs.existsSync(path.join(LEMO_DIR, 'tools/fetch.sh'))) {
    const ok = fs.existsSync(path.join(LEMO_DIR, 'core/tts/kokoro-v1.0.onnx')) && fs.existsSync(path.join(LEMO_DIR, 'core/tts/voices-v1.0.bin'));
    const bash = findGitBash();
    if (!ok && bash) {
      console.log('  Fetching Kokoro v1.0 voice models into Lemo-Opuscar...');
      try { runInherit(bash, ['tools/fetch.sh', 'voice'], LEMO_DIR); } catch (e) { console.log(`  [WARN] Model fetch skipped: ${e.message}`); }
    }
  }
  console.log(`  [OK]   TTS ready! Python interpreter: ${venvPy}`);
  console.log(`         Quick test: "${venvPy}" 06_Tools_Setup/tts_generate.py --text "Hello world" --out test.mp3`);
}

// ============================================================
// 5. HYPERFRAMES CLI (HTML -> Video)
// ============================================================
async function runHyperframes() {
  console.log('\n=== [4/4] Setting Up HyperFrames CLI & Headless Browser ===');
  const [nMaj, nMin] = process.versions.node.split('.').map(Number);
  if (nMaj < 22 || (nMaj === 22 && nMin < 19)) {
    console.log(`  [WARN] HyperFrames requires Node.js 22.19+ (found v${process.versions.node}).`);
    console.log('         Upgrade via: winget install OpenJS.NodeJS.LTS  |  brew install node');
  }
  try {
    if (!probe('hyperframes', ['--version'])) {
      console.log('  Installing HyperFrames CLI globally (npm install -g hyperframes)...');
      runInherit(NPM_BIN, ['install', '-g', 'hyperframes']);
    } else {
      console.log(`  [OK]   HyperFrames CLI already installed: ${probe('hyperframes', ['--version'])}`);
    }
    console.log('  Ensuring headless Chromium browser for rendering...');
    runInherit(NPX_BIN, ['--yes', 'hyperframes', 'browser', 'ensure']);
    console.log('  Running HyperFrames doctor...');
    if (IS_WIN) spawnSync('cmd.exe', ['/d', '/c', NPX_BIN, '--yes', 'hyperframes', 'doctor'], { stdio: 'inherit' });
    else spawnSync(NPX_BIN, ['--yes', 'hyperframes', 'doctor'], { stdio: 'inherit' });
  } catch (err) {
    console.log(`  [WARN] HyperFrames setup incomplete: ${err.message}`);
    console.log('         Manual install: npm install -g hyperframes && npx hyperframes browser ensure');
  }
}

async function main() {
  console.log('====================================================================');
  console.log('  OpenStage — Full-Stack Tooling Setup (Lemo / TTS / HyperFrames)');
  console.log('====================================================================');

  if (RUN.doctor) runDoctor();
  if (ONLY_DOCTOR) return;

  try { if (RUN.fonts) await runFonts(); } catch (e) { console.log(`  [WARN] Fonts: ${e.message}`); }
  try { if (RUN.lemo) await runLemo({ includeVoice: RUN.tts, includeMusic: RUN.musicTier }); } catch (e) { console.log(`  [WARN] Lemo-Opuscar: ${e.message}`); }
  try { if (RUN.tts) await runTts(); } catch (e) { console.log(`  [WARN] TTS: ${e.message}`); }
  try { if (RUN.hyperframes) await runHyperframes(); } catch (e) { console.log(`  [WARN] HyperFrames: ${e.message}`); }

  console.log('\n=== Post-Setup Health Check ===');
  runDoctor();
  console.log('\nAll selected tooling steps finished!');
}

main().catch((err) => {
  console.error('\n[FATAL]', err);
  process.exit(1);
});
