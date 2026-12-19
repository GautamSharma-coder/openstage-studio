#!/usr/bin/env node
/**
 * One-Click Open-Source Asset Downloader (Zero npm dependencies!)
 * Works on Windows, macOS, and Linux (Node.js 18+).
 *
 * Usage:
 *   node download_all_assets.mjs                   # Download/generate everything (skips existing)
 *   node download_all_assets.mjs --icons --sfx     # Only selected categories
 *   node download_all_assets.mjs --dest ./MyAssets # Output to custom directory
 *   node download_all_assets.mjs --force           # Re-download / re-generate even if folder exists
 *   node download_all_assets.mjs --help            # Show help
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));

// --- CLI flags ---
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(`
OpenStage — One-Click Open-Source Asset Downloader
---------------------------------------------------
Downloads free/open-source graphic icons (SVGs), 3D LUTs, FFmpeg motion overlays,
Wikimedia Public Domain/CC0 B-roll, and CC0/synthesized SFX.

Options:
  --all           Download & generate all categories (default if none selected)
  --icons         Download 8 open-source SVG packs (~11,750 icons, doodles, arrows, K8s)
  --luts          Download Film-Luts + SlayCamera + generate 6 brand .cube LUTs
  --motion        Generate 1080p@24fps overlays, loops & grids (requires FFmpeg)
  --broll         Download verified PD/CC0/CC-BY tech/space B-roll from Wikimedia Commons
  --sfx           Download Kenney + UISFX CC0 packs + 32 FFmpeg SFX WAVs (FFmpeg optional)
  --dest <path>   Custom output folder (default: parent folder ../ i.e. 02_Shared_Assets/)
  --force         Re-download / overwrite existing populated folders
  --help, -h      Show this message
`);
  process.exit(0);
}

const destIdx = args.indexOf('--dest');
const OUT_ROOT = destIdx !== -1 && args[destIdx + 1]
  ? path.resolve(args[destIdx + 1])
  : path.resolve(__dirname, CONFIG.defaultOutputRelative || '..');
const FORCE = args.includes('--force');

const selectedFlags = ['--icons', '--luts', '--motion', '--broll', '--sfx'].filter((f) => args.includes(f));
const RUN_ALL = args.includes('--all') || selectedFlags.length === 0;
const RUN = {
  icons: RUN_ALL || args.includes('--icons'),
  luts: RUN_ALL || args.includes('--luts'),
  motion: RUN_ALL || args.includes('--motion'),
  broll: RUN_ALL || args.includes('--broll'),
  sfx: RUN_ALL || args.includes('--sfx')
};

const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'tech-assets-dl-'));
const UA = { 'User-Agent': 'TechContentCreationOneClickDownloader/1.0' };
const TAR_BIN = process.platform === 'win32' ? 'tar.exe' : 'tar';

function hasBinary(cmd) {
  const res = spawnSync(cmd, ['-version'], { stdio: 'ignore' });
  return res.status === 0;
}
const HAS_FFMPEG = hasBinary('ffmpeg');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function countFiles(dir, extFilter) {
  if (!fs.existsSync(dir)) return 0;
  let n = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) n += countFiles(p, extFilter);
    else if (!extFilter || extFilter.test(e.name)) n++;
  }
  return n;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: UA, redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function downloadFile(url, dest) {
  const res = await fetch(url, { headers: UA, redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  ensureDir(path.dirname(dest));
  await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(dest));
}

function extractTar(tgzPath, outDir) {
  ensureDir(outDir);
  execFileSync(TAR_BIN, ['-xzf', tgzPath, '-C', outDir], { stdio: 'ignore' });
}

function copyMatching(srcDir, destDir, predicate) {
  if (!fs.existsSync(srcDir)) return 0;
  let n = 0;
  for (const e of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const sp = path.join(srcDir, e.name);
    const dp = path.join(destDir, e.name);
    if (e.isDirectory()) {
      ensureDir(dp);
      const sub = copyMatching(sp, dp, predicate);
      if (sub === 0) fs.rmdirSync(dp);
      n += sub;
    } else if (predicate(e.name, sp)) {
      ensureDir(destDir);
      fs.copyFileSync(sp, dp);
      n++;
    }
  }
  return n;
}

function copyLicenseFiles(srcRoot, destDir) {
  for (const lf of ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license', 'license.md']) {
    const p = path.join(srcRoot, lf);
    if (fs.existsSync(p)) {
      ensureDir(destDir);
      fs.copyFileSync(p, path.join(destDir, lf));
      break;
    }
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const summary = [];

function record(category, label, status, detail) {
  summary.push({ category, label, status, detail });
  const tag = status === 'OK' ? '[OK]' : status === 'SKIP' ? '[SKIP]' : '[WARN]';
  console.log(`  ${tag} ${label} — ${detail}`);
}

// ============================================================
// 1. TECH ICONS & SVGs
// ============================================================
async function runIcons() {
  console.log('\n=== [1/5] Downloading Open-Source Tech Icons & SVGs ===');
  for (const pack of CONFIG.svgPacks) {
    const destDir = path.join(OUT_ROOT, pack.destSubdir);
    const existing = countFiles(destDir, /\.svg$/i);
    if (!FORCE && existing > 0) {
      record('SVGs', pack.label, 'SKIP', `${existing} SVGs already present`);
      continue;
    }

    try {
      ensureDir(destDir);
      if (pack.type === 'npm') {
        const enc = encodeURIComponent(pack.pkg).replace('%40', '@');
        const meta = await fetchJson(`https://registry.npmjs.org/${enc}/latest`);
        const tgz = path.join(TMP_DIR, `${pack.id}.tgz`);
        const ext = path.join(TMP_DIR, `${pack.id}_ext`);
        await downloadFile(meta.dist.tarball, tgz);
        extractTar(tgz, ext);
        const root = path.join(ext, 'package');
        const count = copyMatching(path.join(root, pack.copyFromRel), destDir, (n) => /\.svg$/i.test(n));
        copyLicenseFiles(root, destDir);
        record('SVGs', pack.label, 'OK', `${count} SVGs (v${meta.version}, ${pack.license})`);
      } else if (pack.type === 'github-doodles') {
        const meta = await fetchJson(`https://api.github.com/repos/${pack.repo}`);
        const branch = meta.default_branch || 'main';
        const tgz = path.join(TMP_DIR, `${pack.id}.tgz`);
        const ext = path.join(TMP_DIR, `${pack.id}_ext`);
        await downloadFile(`https://codeload.github.com/${pack.repo}/tar.gz/refs/heads/${branch}`, tgz);
        extractTar(tgz, ext);
        const root = path.join(ext, fs.readdirSync(ext)[0]);
        let count = 0;
        count += copyMatching(path.join(root, 'icons'), path.join(destDir, 'static'), (n) => /\.svg$/i.test(n));
        count += copyMatching(path.join(root, 'icons-animated'), path.join(destDir, 'animated'), (n) => /\.svg$/i.test(n));
        copyLicenseFiles(root, destDir);
        record('SVGs', pack.label, 'OK', `${count} SVGs (${pack.license})`);
      } else if (pack.type === 'github-handy-arrows') {
        const meta = await fetchJson(`https://api.github.com/repos/${pack.repo}`);
        const branch = meta.default_branch || 'main';
        const tgz = path.join(TMP_DIR, `${pack.id}.tgz`);
        const ext = path.join(TMP_DIR, `${pack.id}_ext`);
        await downloadFile(`https://codeload.github.com/${pack.repo}/tar.gz/refs/heads/${branch}`, tgz);
        extractTar(tgz, ext);
        const root = path.join(ext, fs.readdirSync(ext)[0]);
        let count = 0;
        for (const sub of ['arrows', 'doodles', 'illustrations', 'infographic', 'underlines']) {
          count += copyMatching(path.join(root, 'static', sub), path.join(destDir, sub), (n) => /\.svg$/i.test(n));
        }
        record('SVGs', pack.label, 'OK', `${count} SVGs (${pack.license})`);
      } else if (pack.type === 'github-subtree') {
        const meta = await fetchJson(`https://api.github.com/repos/${pack.repo}`);
        const branch = meta.default_branch || 'main';
        const tree = await fetchJson(`https://api.github.com/repos/${pack.repo}/git/trees/${branch}?recursive=1`);
        const svgs = (tree.tree || []).filter((t) => t.type === 'blob' && t.path.startsWith(pack.treePath + '/') && /\.svg$/i.test(t.path));
        let count = 0;
        for (let i = 0; i < svgs.length; i += 10) {
          await Promise.all(svgs.slice(i, i + 10).map(async (item) => {
            const rel = item.path.slice(pack.treePath.length + 1);
            await downloadFile(`https://raw.githubusercontent.com/${pack.repo}/${branch}/${item.path}`, path.join(destDir, rel));
            count++;
          }));
        }
        try { await downloadFile(`https://raw.githubusercontent.com/${pack.repo}/${branch}/LICENSE`, path.join(destDir, 'LICENSE')); } catch {}
        record('SVGs', pack.label, 'OK', `${count} SVGs (${pack.license})`);
      }
    } catch (err) {
      record('SVGs', pack.label, 'WARN', err.message);
    }
  }
}

// ============================================================
// 2. 3D LUTs (.cube)
// ============================================================
function clamp(x, a = 0, b = 1) { return Math.min(b, Math.max(a, x)); }
function smoothstep(e0, e1, x) { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }
function luma(r, g, b) { return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function sCurve(v, s = 0.22) { return clamp(lerp(v, v * v * (3 - 2 * v), s)); }
function satAdj(r, g, b, m) { const y = luma(r, g, b); return [clamp(lerp(y, r, m)), clamp(lerp(y, g, m)), clamp(lerp(y, b, m))]; }

function writeCube(outDir, filename, title, fn) {
  const N = 33;
  const lines = [`TITLE "${title}"`, `LUT_3D_SIZE ${N}`, 'DOMAIN_MIN 0.0 0.0 0.0', 'DOMAIN_MAX 1.0 1.0 1.0', ''];
  for (let b = 0; b < N; b++) {
    for (let g = 0; g < N; g++) {
      for (let r = 0; r < N; r++) {
        const [ro, go, bo] = fn(r / (N - 1), g / (N - 1), b / (N - 1));
        lines.push(`${clamp(ro).toFixed(6)} ${clamp(go).toFixed(6)} ${clamp(bo).toFixed(6)}`);
      }
    }
  }
  fs.writeFileSync(path.join(outDir, filename), lines.join('\n') + '\n');
}

async function runLuts() {
  console.log('\n=== [2/5] Downloading & Generating 3D LUTs (.cube) ===');
  for (const pack of CONFIG.lutPacks) {
    const destDir = path.join(OUT_ROOT, pack.destSubdir);
    const existing = countFiles(destDir, /\.(cube|3dl)$/i);
    if (!FORCE && existing > 0) {
      record('LUTs', pack.label, 'SKIP', `${existing} LUTs already present`);
      continue;
    }
    try {
      const meta = await fetchJson(`https://api.github.com/repos/${pack.repo}`);
      const branch = meta.default_branch || 'main';
      const tgz = path.join(TMP_DIR, `${pack.id}.tgz`);
      const ext = path.join(TMP_DIR, `${pack.id}_ext`);
      await downloadFile(`https://codeload.github.com/${pack.repo}/tar.gz/refs/heads/${branch}`, tgz);
      extractTar(tgz, ext);
      const root = path.join(ext, fs.readdirSync(ext)[0]);
      ensureDir(destDir);
      let count = 0;
      const walk = (d) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, e.name);
          if (e.isDirectory() && e.name !== '.git') walk(full);
          else if (/\.(cube|3dl)$/i.test(e.name)) {
            const rel = path.relative(root, d).replace(/[\\\/]+/g, '_');
            const name = ((rel && rel !== '.' && !rel.toLowerCase().includes('luts')) ? `${rel}__` : '') + e.name;
            const out = path.join(destDir, name.replace(/[^\w.\-]+/g, '_'));
            if (!fs.existsSync(out)) { fs.copyFileSync(full, out); count++; }
          }
        }
      };
      walk(root);
      copyLicenseFiles(root, destDir);
      record('LUTs', pack.label, 'OK', `${count} LUTs (${pack.license})`);
    } catch (err) {
      record('LUTs', pack.label, 'WARN', err.message);
    }
  }

  // Custom brand-matched LUTs (pure JS, no FFmpeg needed)
  const brandDir = path.join(OUT_ROOT, 'Motion_Graphics_LUTs/LUTs/03_Channel_Brand_Custom');
  const existingBrand = countFiles(brandDir, /\.cube$/i);
  if (!FORCE && existingBrand >= 6) {
    record('LUTs', 'Channel Brand Custom LUTs', 'SKIP', `${existingBrand} LUTs already present`);
  } else {
    ensureDir(brandDir);
    writeCube(brandDir, '01_brand_deep_ink_clean.cube', 'Brand Deep Ink Clean', (r, g, b) => {
      r = sCurve(r, 0.25); g = sCurve(g, 0.25); b = sCurve(b, 0.25);
      const sh = 1 - smoothstep(0, 0.45, luma(r, g, b));
      return satAdj(r * (1 - 0.04 * sh), g * (1 - 0.01 * sh), b + 0.025 * sh * (1 - b), 1.04);
    });
    writeCube(brandDir, '02_brand_signal_lime_tech.cube', 'Brand Signal Lime Tech', (r, g, b) => {
      r = sCurve(r, 0.30); g = sCurve(g, 0.30); b = sCurve(b, 0.30);
      const y = luma(r, g, b); const sh = 1 - smoothstep(0, 0.48, y); const hi = smoothstep(0.50, 1, y);
      return satAdj(r - 0.028 * sh + 0.012 * hi, g + 0.008 * sh + 0.032 * hi, b + 0.035 * sh - 0.025 * hi, 1.08);
    });
    writeCube(brandDir, '03_brand_coral_teal_cinema.cube', 'Brand Coral Teal Cinema', (r, g, b) => {
      r = sCurve(r, 0.35); g = sCurve(g, 0.32); b = sCurve(b, 0.30);
      const y = luma(r, g, b); const sh = 1 - smoothstep(0, 0.50, y); const hi = smoothstep(0.45, 0.95, y);
      return satAdj(r - 0.035 * sh + 0.055 * hi, g + 0.010 * sh + 0.005 * hi, b + 0.042 * sh - 0.040 * hi, 1.06);
    });
    writeCube(brandDir, '04_brand_matte_sketchnote.cube', 'Brand Matte Sketchnote', (r, g, b) => {
      r = lerp(0.035, 0.96, sCurve(r, 0.14)); g = lerp(0.040, 0.955, sCurve(g, 0.14)); b = lerp(0.048, 0.94, sCurve(b, 0.14));
      return satAdj(r, g, b, 0.90);
    });
    writeCube(brandDir, '05_brand_cyber_night.cube', 'Brand Cyber Night', (r, g, b) => {
      r = sCurve(Math.pow(clamp(r), 1.12), 0.42); g = sCurve(Math.pow(clamp(g), 1.08), 0.42); b = sCurve(Math.pow(clamp(b), 1.04), 0.42);
      const sh = 1 - smoothstep(0, 0.55, luma(r, g, b));
      return satAdj(r - 0.025 * sh, g + 0.005 * sh, b + 0.038 * sh, 1.14);
    });
    writeCube(brandDir, '06_brand_bw_punchy.cube', 'Brand B&W Punchy', (r, g, b) => {
      const c = sCurve(0.299 * r + 0.587 * g + 0.114 * b, 0.55);
      return [c * 0.985, c * 0.995, c];
    });
    record('LUTs', 'Channel Brand Custom LUTs', 'OK', '6 brand-matched 33x33x33 .cube LUTs');
  }
}

// ============================================================
// 3. MOTION GRAPHICS OVERLAYS & GRIDS (FFmpeg)
// ============================================================
function ffExec(ffArgs) {
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...ffArgs], { stdio: 'inherit' });
}

async function runMotion() {
  console.log('\n=== [3/5] Generating Motion Graphics, Loops & Textures ===');
  if (!HAS_FFMPEG) {
    record('Motion', 'FFmpeg Overlays & Grids', 'WARN', 'FFmpeg not found — install FFmpeg (winget install Gyan.FFmpeg / brew install ffmpeg) and re-run with --motion');
    return;
  }
  const ovDir = path.join(OUT_ROOT, 'Motion_Graphics_LUTs/Motion_Graphics/01_Overlays_And_Transitions');
  const bgDir = path.join(OUT_ROOT, 'Motion_Graphics_LUTs/Motion_Graphics/02_Background_Loops');
  const txDir = path.join(OUT_ROOT, 'Motion_Graphics_LUTs/Motion_Graphics/03_Static_Textures_Grids');
  [ovDir, bgDir, txDir].forEach(ensureDir);

  const jobs = [
    [path.join(txDir, 'tech_blueprint_grid_dark_1080p.png'), ['-f','lavfi','-i','color=c=#0B1118:s=1920x1080:d=1','-vf','drawgrid=w=80:h=80:t=1:c=#2B3A42@0.42,drawgrid=w=400:h=400:t=2:c=#2B3A42@0.70,vignette=PI/4.5','-frames:v','1']],
    [path.join(txDir, 'tech_dot_grid_dark_1080p.png'), ['-f','lavfi','-i','color=c=#0B1118:s=1920x1080:d=1','-vf',"geq=r='if(lt(mod(X,48),3)*lt(mod(Y,48),3),55,11)':g='if(lt(mod(X,48),3)*lt(mod(Y,48),3),72,17)':b='if(lt(mod(X,48),3)*lt(mod(Y,48),3),82,24)',vignette=PI/4.2",'-frames:v','1']],
    [path.join(txDir, 'paper_grain_sketchnote_1080p.png'), ['-f','lavfi','-i','color=c=#F4F1EA:s=1920x1080:d=1','-vf','noise=alls=7:allf=t+u,gblur=sigma=0.35,vignette=PI/6','-frames:v','1']],
    [path.join(txDir, 'vignette_multiply_1080p.png'), ['-f','lavfi','-i','color=c=#FFFFFF:s=1920x1080:d=1','-vf','vignette=PI/3.4','-frames:v','1']],
    [path.join(bgDir, 'bg_tech_grid_lime_scan_1080p_24fps.mp4'), ['-f','lavfi','-i','color=c=#0B1118:s=1920x1080:r=24:d=8','-vf',"drawgrid=w=96:h=96:t=1:c=#2B3A42@0.38,drawbox=x=0:y='mod(t*180,1080)-20':w=1920:h=3:color=#C6F277@0.28:t=fill,drawbox=x=0:y='mod(t*180,1080)-120':w=1920:h=100:color=#C6F277@0.045:t=fill,vignette=PI/4.0,format=yuv420p",'-c:v','libx264','-preset','fast','-crf','20','-movflags','+faststart']],
    [path.join(bgDir, 'bg_ambient_lime_coral_glow_1080p_24fps.mp4'), ['-f','lavfi','-i','color=c=#0B1118:s=480x270:r=24:d=8','-vf',"geq=r='clip(11+28*exp(-((X-(240+130*sin(2*PI*T/8)))^2+(Y-(135+52*cos(2*PI*T/8)))^2)/13750)+46*exp(-((X-(240-130*cos(2*PI*T/8)))^2+(Y-(135+45*sin(2*PI*T/8)))^2)/16250),0,255)':g='clip(17+44*exp(-((X-(240+130*sin(2*PI*T/8)))^2+(Y-(135+52*cos(2*PI*T/8)))^2)/13750)+18*exp(-((X-(240-130*cos(2*PI*T/8)))^2+(Y-(135+45*sin(2*PI*T/8)))^2)/16250),0,255)':b='clip(24+14*exp(-((X-(240+130*sin(2*PI*T/8)))^2+(Y-(135+52*cos(2*PI*T/8)))^2)/13750)+16*exp(-((X-(240-130*cos(2*PI*T/8)))^2+(Y-(135+45*sin(2*PI*T/8)))^2)/16250),0,255)',scale=1920:1080:flags=bicubic,format=yuv420p",'-c:v','libx264','-preset','fast','-crf','20','-movflags','+faststart']],
    [path.join(ovDir, 'overlay_film_grain_neutral_1080p_24fps.mp4'), ['-f','lavfi','-i','color=c=#808080:s=1920x1080:r=24:d=6','-vf','noise=alls=12:allf=t+u,format=yuv420p','-c:v','libx264','-preset','fast','-tune','grain','-crf','26','-movflags','+faststart']],
    [path.join(ovDir, 'overlay_crt_scanlines_screen_1080p_24fps.mp4'), ['-f','lavfi','-i','color=c=#000000:s=1920x1080:r=24:d=6','-vf',"geq=lum='if(lt(mod(Y+T*24,6),2),110,10)':cb=128:cr=128,format=yuv420p",'-c:v','libx264','-preset','fast','-crf','20','-movflags','+faststart']],
    [path.join(ovDir, 'transition_light_leak_coral_screen_1080p_24fps.mp4'), ['-f','lavfi','-i','color=c=#000000:s=480x270:r=24:d=3','-vf',"geq=r='clip(255*sin(PI*T/3)*exp(-((X-(-75+630*T/3))^2+(Y-135)^2/4)/20000),0,255)':g='clip(128*sin(PI*T/3)*exp(-((X-(-75+630*T/3))^2+(Y-135)^2/4)/20000),0,255)':b='clip(102*sin(PI*T/3)*exp(-((X-(-75+630*T/3))^2+(Y-135)^2/4)/20000),0,255)',scale=1920:1080:flags=bicubic,format=yuv420p",'-c:v','libx264','-preset','fast','-crf','18','-movflags','+faststart']],
    [path.join(ovDir, 'transition_light_leak_lime_screen_1080p_24fps.mp4'), ['-f','lavfi','-i','color=c=#000000:s=480x270:r=24:d=3','-vf',"geq=r='clip(198*sin(PI*T/3)*exp(-((X-(555-630*T/3))^2+(Y-135)^2/4)/18750),0,255)':g='clip(242*sin(PI*T/3)*exp(-((X-(555-630*T/3))^2+(Y-135)^2/4)/18750),0,255)':b='clip(119*sin(PI*T/3)*exp(-((X-(555-630*T/3))^2+(Y-135)^2/4)/18750),0,255)',scale=1920:1080:flags=bicubic,format=yuv420p",'-c:v','libx264','-preset','fast','-crf','18','-movflags','+faststart']],
    [path.join(ovDir, 'transition_glitch_rgb_screen_1080p_24fps.mp4'), ['-f','lavfi','-i','color=c=#000000:s=1920x1080:r=24:d=1.5','-vf',"geq=r='if(lt(abs(sin(Y*0.13+T*60)*cos(T*43)),0.18),220,0)':g='if(lt(abs(sin(Y*0.13+T*57+0.4)*cos(T*43)),0.14),240,0)':b='if(lt(abs(sin(Y*0.13+T*63+0.8)*cos(T*43)),0.16),255,0)',rgbashift=rh=-18:bh=18,fade=t=in:st=0:d=0.25,fade=t=out:st=1.2:d=0.3,format=yuv420p",'-c:v','libx264','-preset','fast','-crf','19','-movflags','+faststart']]
  ];

  let rendered = 0; let skipped = 0;
  for (const [outFile, ffArgs] of jobs) {
    if (!FORCE && fs.existsSync(outFile)) { skipped++; continue; }
    try {
      ffExec([...ffArgs, outFile]);
      rendered++;
    } catch (err) {
      record('Motion', path.basename(outFile), 'WARN', err.message);
    }
  }
  record('Motion', 'Overlays, Loops & Static Grids', rendered > 0 ? 'OK' : 'SKIP', `rendered ${rendered}, skipped ${skipped}`);
}

// ============================================================
// 4. STOCK B-ROLL (Wikimedia Commons PD / CC0 / CC-BY)
// ============================================================
function stripHtml(s = '') { return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
function isPermissive(l = '') {
  const x = l.toLowerCase();
  return x.includes('cc0') || x.includes('public domain') || x.includes('pd-') || x.includes('cc by') || x.includes('cc-by');
}
function safeVideoName(title, mime) {
  const raw = title.replace(/^File:/i, '');
  const m = raw.match(/\.(webm|mp4|ogv)$/i);
  const ext = m ? m[0].toLowerCase() : (mime === 'video/mp4' ? '.mp4' : '.webm');
  return raw.replace(/\.(webm|mp4|ogv)$/i, '').replace(/\s+/g, '_').replace(/[^\w\-]+/g, '').slice(0, 64) + ext;
}

async function runBroll() {
  console.log('\n=== [4/5] Downloading Stock B-Roll (Wikimedia Commons PD/CC0/CC-BY) ===');
  const brollRoot = path.join(OUT_ROOT, 'Stock_B-Roll');
  const existingTotal = countFiles(brollRoot, /\.(webm|mp4)$/i);
  if (!FORCE && existingTotal >= 6) {
    record('B-Roll', 'Wikimedia Commons Tech/Space Clips', 'SKIP', `${existingTotal} video clips already present`);
    return;
  }

  const credits = [];
  const used = new Set();
  for (const q of CONFIG.wikimediaBrollQueries) {
    try {
      const params = new URLSearchParams({
        action: 'query', format: 'json', generator: 'search',
        gsrnamespace: '6', gsrlimit: '20', gsrsearch: `${q.query} filetype:video`,
        prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata|dimensions'
      });
      const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params.toString()}`);
      const pages = Object.values(data.query?.pages || {});
      const hits = [];
      for (const p of pages) {
        if (used.has(p.title)) continue;
        const info = p.imageinfo?.[0];
        if (!info || (!info.mime?.startsWith('video/webm') && !info.mime?.startsWith('video/mp4'))) continue;
        const w = info.width || 0; const h = info.height || 0;
        const sizeMB = (info.size || 0) / 1048576;
        if (w < 960 || h < 540 || w < h || sizeMB < 0.3 || sizeMB > 25) continue;
        const lic = stripHtml(info.extmetadata?.LicenseShortName?.value || '');
        if (!isPermissive(lic)) continue;
        const tl = p.title.toLowerCase();
        if (/(medal_of_freedom|permian|oil_field|interview|conference|speech)/.test(tl)) continue;
        hits.push({
          title: p.title, url: info.url, descUrl: info.descriptionurl, w, h,
          sizeMB: Number(sizeMB.toFixed(2)), mime: info.mime, license: lic,
          author: stripHtml(info.extmetadata?.Artist?.value || 'Unknown')
        });
      }
      hits.sort((a, b) => a.sizeMB - b.sizeMB);
      let got = 0;
      for (const c of hits) {
        if (got >= q.maxClips) break;
        const fname = safeVideoName(c.title, c.mime);
        const out = path.join(OUT_ROOT, q.destSubdir, fname);
        try {
          await downloadFile(c.url, out);
          used.add(c.title);
          credits.push({ file: fname, folder: path.basename(q.destSubdir), title: c.title.replace(/^File:/i, ''), resolution: `${c.w}x${c.h}`, sizeMB: c.sizeMB, license: c.license, author: c.author, sourceUrl: c.descUrl });
          got++;
          await sleep(1200); // stay polite with Wikimedia rate limits
        } catch (err) {
          if (fs.existsSync(out)) fs.unlinkSync(out);
          if (String(err.message).includes('429')) {
            console.log('  [INFO] Wikimedia rate-limited (HTTP 429); stopping B-roll loop politely.');
            break;
          }
        }
      }
      record('B-Roll', `Query "${q.query}"`, got > 0 ? 'OK' : 'WARN', `${got} clip(s)`);
    } catch (err) {
      record('B-Roll', `Query "${q.query}"`, 'WARN', err.message);
    }
  }
  if (credits.length > 0) {
    ensureDir(brollRoot);
    fs.writeFileSync(path.join(brollRoot, 'CREDITS.json'), JSON.stringify(credits, null, 2) + '\n');
  }
}

// ============================================================
// 5. SOUND EFFECTS (CC0 Kenney + UISFX + FFmpeg Synth WAVs)
// ============================================================
function ffWav(outRel, argsIn) {
  const out = path.join(OUT_ROOT, 'SFX', outRel);
  if (!FORCE && fs.existsSync(out)) return false;
  ensureDir(path.dirname(out));
  ffExec([...argsIn, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', out]);
  return true;
}

async function runSfx() {
  console.log('\n=== [5/5] Downloading CC0 SFX Packs & Synthesizing Explainer WAVs ===');
  for (const pack of CONFIG.sfxPacks) {
    const destDir = path.join(OUT_ROOT, pack.destSubdir);
    const existing = countFiles(destDir, /\.(wav|mp3|ogg)$/i);
    if (!FORCE && existing > 0) {
      record('SFX', pack.repo, 'SKIP', `${existing} audio files already present`);
      continue;
    }
    try {
      const meta = await fetchJson(`https://api.github.com/repos/${pack.repo}`);
      const branch = meta.default_branch || 'main';
      const tgz = path.join(TMP_DIR, `${pack.id}.tgz`);
      const ext = path.join(TMP_DIR, `${pack.id}_ext`);
      await downloadFile(`https://codeload.github.com/${pack.repo}/tar.gz/refs/heads/${branch}`, tgz);
      extractTar(tgz, ext);
      const root = path.join(ext, fs.readdirSync(ext)[0]);
      ensureDir(destDir);

      let count = 0;
      const walk = (d) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, e.name);
          if (e.isDirectory() && e.name !== '.git' && e.name !== 'node_modules') walk(full);
          else if (/\.(wav|mp3|ogg)$/i.test(e.name)) {
            let outName;
            if (pack.type === 'kenney') {
              outName = `${pack.prefix}_${e.name}`;
            } else {
              outName = path.relative(root, full).replace(/[\\\/]+/g, '_').replace(/^packages_uisfx_sounds_/i, '');
            }
            fs.copyFileSync(full, path.join(destDir, outName));
            count++;
          }
        }
      };
      walk(root);
      copyLicenseFiles(root, destDir);
      record('SFX', pack.repo, 'OK', `${count} audio files (${pack.license})`);
    } catch (err) {
      record('SFX', pack.repo, 'WARN', err.message);
    }
  }

  if (!HAS_FFMPEG) {
    record('SFX', '32 Editorial Synth WAVs', 'WARN', 'FFmpeg not found — install FFmpeg and re-run with --sfx');
    return;
  }

  const LIM = 'alimiter=level_in=1:level_out=0.89:limit=0.89:attack=2:release=40';
  const synth = [
    ['Whooshes_Transitions/whoosh_fast_tight.wav', ['-f','lavfi','-i','anoisesrc=d=0.28:c=pink:a=0.9:r=48000','-af',`highpass=f=240,lowpass=f=2800,aphaser=type=t:speed=1.9:decay=0.35,afade=t=in:st=0:d=0.07:curve=esin,afade=t=out:st=0.10:d=0.18:curve=qsin,volume=2.0,${LIM}`]],
    ['Whooshes_Transitions/whoosh_medium_airy.wav', ['-f','lavfi','-i','anoisesrc=d=0.55:c=pink:a=0.85:r=48000','-af',`highpass=f=180,bandpass=f=1500:w=1100,aphaser=type=s:speed=1.8:decay=0.45,afade=t=in:st=0:d=0.18:curve=esin,afade=t=out:st=0.24:d=0.31:curve=qsin,volume=2.3,${LIM}`]],
    ['Whooshes_Transitions/whoosh_deep_cinematic.wav', ['-f','lavfi','-i','anoisesrc=d=0.90:c=brown:a=0.95:r=48000','-f','lavfi','-i',"aevalsrc='0.45*sin(2*PI*(55+110*sin(PI*t/0.9))*t)':d=0.90:s=48000",'-filter_complex',`[0:a]highpass=f=70,lowpass=f=900,volume=2.4[n];[1:a]volume=0.8[s];[n][s]amix=inputs=2:normalize=0,afade=t=in:st=0:d=0.28:curve=esin,afade=t=out:st=0.36:d=0.54:curve=qsin,${LIM}`]],
    ['Whooshes_Transitions/swipe_soft_card.wav', ['-f','lavfi','-i','anoisesrc=d=0.18:c=white:a=0.6:r=48000','-af',`bandpass=f=2200:w=1600,afade=t=in:st=0:d=0.04,afade=t=out:st=0.06:d=0.12:curve=exp,volume=1.6,${LIM}`]],
    ['Whooshes_Transitions/whip_pan_stereo.wav', ['-f','lavfi','-i','anoisesrc=d=0.32:c=pink:a=0.9:r=48000','-af',`highpass=f=300,lowpass=f=3400,apulsator=mode=sine:hz=1.6:amount=0.95:offset_r=0.5,afade=t=in:st=0:d=0.08,afade=t=out:st=0.12:d=0.20,volume=2.1,${LIM}`]],
    ['Whooshes_Transitions/reverse_suck_in.wav', ['-f','lavfi','-i','anoisesrc=d=0.65:c=pink:a=0.8:r=48000','-af',`highpass=f=250,lowpass=f=4800,afade=t=out:st=0:d=0.65:curve=exp,areverse,volume=2.0,${LIM}`]],
    ['Risers_Hits/riser_tension_2s.wav', ['-f','lavfi','-i','anoisesrc=d=2.0:c=pink:a=0.6:r=48000','-f','lavfi','-i',"aevalsrc='0.4*sin(2*PI*(80*pow(6,t/2))*t)':d=2.0:s=48000",'-filter_complex',`[0:a]highpass=f=300,lowpass=f=4200,volume=1.3[n];[1:a]volume=0.8[s];[n][s]amix=inputs=2:normalize=0,afade=t=in:st=0:d=1.85:curve=exp,afade=t=out:st=1.94:d=0.06,${LIM}`]],
    ['Risers_Hits/riser_tech_synth_3s.wav', ['-f','lavfi','-i',"aevalsrc='(0.28*sin(2*PI*(110*pow(4,t/3))*t)+0.16*sin(2*PI*(165*pow(4,t/3))*t)+0.10*sin(2*PI*(220*pow(4,t/3))*t))':d=3.0:s=48000",'-af',`lowpass=f=3200,afade=t=in:st=0:d=2.8:curve=exp,afade=t=out:st=2.92:d=0.08,volume=1.3,${LIM}`]],
    ['Risers_Hits/impact_sub_drop.wav', ['-f','lavfi','-i',"aevalsrc='0.9*sin(2*PI*(130*exp(-4.5*t)+34)*t)*exp(-2.8*t)':d=1.1:s=48000",'-af',`lowpass=f=220,afade=t=in:st=0:d=0.004,afade=t=out:st=0.75:d=0.35,${LIM}`]],
    ['Risers_Hits/impact_punch_tight.wav', ['-f','lavfi','-i',"aevalsrc='0.85*sin(2*PI*(180*exp(-18*t)+48)*t)*exp(-9*t)':d=0.40:s=48000",'-f','lavfi','-i','anoisesrc=d=0.40:c=pink:a=0.4:r=48000','-filter_complex',`[1:a]lowpass=f=1200,afade=t=out:st=0.02:d=0.09:curve=exp[n];[0:a][n]amix=inputs=2:normalize=0,${LIM}`]],
    ['Risers_Hits/impact_bass_boom.wav', ['-f','lavfi','-i',"aevalsrc='0.8*sin(2*PI*(95*exp(-3.2*t)+32)*t)*exp(-1.9*t)':d=1.6:s=48000",'-f','lavfi','-i','anoisesrc=d=1.6:c=brown:a=0.5:r=48000','-filter_complex',`[1:a]lowpass=f=450,afade=t=out:st=0.05:d=1.1:curve=exp[n];[0:a][n]amix=inputs=2:normalize=0,volume=1.3,${LIM}`]],
    ['Risers_Hits/reveal_shimmer_hit.wav', ['-f','lavfi','-i',"aevalsrc='(0.25*sin(2*PI*523.25*t)+0.22*sin(2*PI*659.25*t)+0.20*sin(2*PI*783.99*t)+0.18*sin(2*PI*1046.5*t))*exp(-3.0*t)':d=1.2:s=48000",'-af',`afade=t=in:st=0:d=0.008,afade=t=out:st=0.85:d=0.35,volume=1.1,${LIM}`]],
    ['UI_Clicks_Typing/mouse_click_crisp.wav', ['-f','lavfi','-i','anoisesrc=d=0.035:c=white:a=0.9:r=48000','-af',`bandpass=f=3200:w=1800,afade=t=out:st=0.004:d=0.03:curve=exp,volume=1.5,${LIM}`]],
    ['UI_Clicks_Typing/toggle_switch_on.wav', ['-f','lavfi','-i',"aevalsrc='0.6*sin(2*PI*(520+680*t/0.09)*t)*exp(-24*t)':d=0.09:s=48000",'-af',LIM]],
    ['UI_Clicks_Typing/toggle_switch_off.wav', ['-f','lavfi','-i',"aevalsrc='0.6*sin(2*PI*(980-520*t/0.09)*t)*exp(-24*t)':d=0.09:s=48000",'-af',LIM]],
    ['UI_Clicks_Typing/typing_burst_mechanical_2s.wav', ['-f','lavfi','-i','anoisesrc=d=2.0:c=white:a=0.85:r=48000','-af',`bandpass=f=2400:w=1600,volume='if(lt(mod(t,0.11),0.022)*gt(sin(t*37),-0.3),1.1,0.0)':eval=frame,${LIM}`]],
    ['UI_Clicks_Typing/typing_burst_soft_2s.wav', ['-f','lavfi','-i','anoisesrc=d=2.0:c=pink:a=0.9:r=48000','-af',`bandpass=f=1100:w=900,volume='if(lt(mod(t,0.13),0.026)*gt(cos(t*29),-0.4),1.3,0.0)':eval=frame,${LIM}`]],
    ['Pop_Notification/pop_bubble_bright.wav', ['-f','lavfi','-i',"aevalsrc='0.85*sin(2*PI*(340+920*t/0.11)*t)*exp(-26*t)':d=0.11:s=48000",'-af',`afade=t=in:st=0:d=0.003,${LIM}`]],
    ['Pop_Notification/pop_bubble_low.wav', ['-f','lavfi','-i',"aevalsrc='0.85*sin(2*PI*(210+520*t/0.13)*t)*exp(-22*t)':d=0.13:s=48000",'-af',`afade=t=in:st=0:d=0.003,${LIM}`]],
    ['Pop_Notification/pop_badge_triple.wav', ['-f','lavfi','-i',"aevalsrc='0.7*(sin(2*PI*(440+400*mod(t,0.12)/0.12)*t)*exp(-28*mod(t,0.12)))':d=0.36:s=48000",'-af',`afade=t=out:st=0.30:d=0.06,${LIM}`]],
    ['Pop_Notification/notif_ding_soft.wav', ['-f','lavfi','-i',"aevalsrc='(0.5*sin(2*PI*1046.5*t)+0.22*sin(2*PI*2093*t))*exp(-5.5*t)':d=0.65:s=48000",'-af',`afade=t=in:st=0:d=0.004,${LIM}`]],
    ['Pop_Notification/notif_alert_double.wav', ['-f','lavfi','-i',"aevalsrc='(0.55*sin(2*PI*880*t)*exp(-14*t)*lt(t,0.16)+0.55*sin(2*PI*1174.66*(t-0.14))*exp(-10*(t-0.14))*gte(t,0.14))':d=0.52:s=48000",'-af',`afade=t=in:st=0:d=0.003,${LIM}`]],
    ['Pop_Notification/error_glitch_buzz.wav', ['-f','lavfi','-i',"aevalsrc='(0.45*if(gt(sin(2*PI*145*t),0),1,-1)+0.3*if(gt(sin(2*PI*152*t),0),1,-1))*exp(-7*t)':d=0.30:s=48000",'-af',`lowpass=f=1800,afade=t=out:st=0.22:d=0.08,${LIM}`]],
    ['Pop_Notification/success_sparkle_chord.wav', ['-f','lavfi','-i',"aevalsrc='(0.45*sin(2*PI*523.25*t)*exp(-5*t)+0.45*sin(2*PI*659.25*(t-0.06))*exp(-5*(t-0.06))*gte(t,0.06)+0.45*sin(2*PI*783.99*(t-0.12))*exp(-4*(t-0.12))*gte(t,0.12)+0.40*sin(2*PI*1046.5*(t-0.18))*exp(-3.5*(t-0.18))*gte(t,0.18))':d=0.85:s=48000",'-af',LIM]],
    ['Digital_Glitch_Data/glitch_stutter_short.wav', ['-f','lavfi','-i','anoisesrc=d=0.34:c=white:a=0.7:r=48000','-f','lavfi','-i',"aevalsrc='0.5*if(gt(sin(2*PI*(260+600*sin(85*t))*t),0),1,-1)':d=0.34:s=48000",'-filter_complex',`[0:a][1:a]amix=inputs=2:normalize=0,volume='if(gt(sin(t*140),-0.1),1.0,0.1)':eval=frame,highpass=f=220,afade=t=out:st=0.28:d=0.06,${LIM}`]],
    ['Digital_Glitch_Data/data_stream_bleeps_1s.wav', ['-f','lavfi','-i',"aevalsrc='0.45*sin(2*PI*(700+900*mod(floor(t*14)*0.618,1))*t)*gt(sin(t*14*2*PI),0.15)':d=1.0:s=48000",'-af',`afade=t=in:st=0:d=0.02,afade=t=out:st=0.88:d=0.12,${LIM}`]],
    ['Digital_Glitch_Data/terminal_boot_beep.wav', ['-f','lavfi','-i',"aevalsrc='(0.45*sin(2*PI*1000*t)*lt(t,0.08)+0.45*sin(2*PI*1400*t)*gte(t,0.11)*lt(t,0.19))':d=0.24:s=48000",'-af',`afade=t=out:st=0.20:d=0.04,${LIM}`]],
    ['Digital_Glitch_Data/scan_sweep_laser.wav', ['-f','lavfi','-i',"aevalsrc='0.55*sin(2*PI*(280+2200*pow(t/0.55,1.8))*t)*exp(-2.8*t)':d=0.55:s=48000",'-af',`afade=t=in:st=0:d=0.01,${LIM}`]],
    ['Paper_Sketch_Pen/marker_stroke_short.wav', ['-f','lavfi','-i','anoisesrc=d=0.22:c=pink:a=0.85:r=48000','-af',`bandpass=f=1800:w=1400,afade=t=in:st=0:d=0.03,afade=t=out:st=0.15:d=0.07,volume=1.6,${LIM}`]],
    ['Paper_Sketch_Pen/marker_stroke_long.wav', ['-f','lavfi','-i','anoisesrc=d=0.58:c=pink:a=0.80:r=48000','-af',`bandpass=f=1800:w=1500,volume='0.8+0.3*sin(2*PI*t/0.25)':eval=frame,afade=t=in:st=0:d=0.06,afade=t=out:st=0.45:d=0.13,volume=1.6,${LIM}`]],
    ['Paper_Sketch_Pen/pencil_scratch_quick.wav', ['-f','lavfi','-i','anoisesrc=d=0.30:c=white:a=0.55:r=48000','-af',`highpass=f=1800,lowpass=f=5600,volume='0.6+0.6*abs(sin(t*36))':eval=frame,afade=t=in:st=0:d=0.02,afade=t=out:st=0.22:d=0.08,${LIM}`]],
    ['Paper_Sketch_Pen/paper_page_flip.wav', ['-f','lavfi','-i','anoisesrc=d=0.38:c=pink:a=0.9:r=48000','-af',`highpass=f=600,lowpass=f=4500,volume='0.8*sin(PI*t/0.38)*(0.6+0.5*sin(t*42))':eval=frame,afade=t=out:st=0.30:d=0.08,volume=1.8,${LIM}`]]
  ];
  let created = 0; let skipped = 0;
  for (const [rel, ffArgs] of synth) {
    if (ffWav(rel, ffArgs)) created++;
    else skipped++;
  }
  record('SFX', '32 Editorial Synth WAVs', created > 0 ? 'OK' : 'SKIP', `generated ${created}, skipped ${skipped}`);
}

async function main() {
  console.log('==============================================================');
  console.log('  OpenStage — One-Click Open-Source Asset Setup');
  console.log('==============================================================');
  console.log(`Output folder : ${OUT_ROOT}`);
  console.log(`FFmpeg found  : ${HAS_FFMPEG ? 'YES (full motion + synth SFX enabled)' : 'NO (downloads still work!)'}`);
  console.log(`Force mode    : ${FORCE ? 'YES (overwrite existing)' : 'NO (skip already present)'}`);

  try {
    if (RUN.icons) await runIcons();
    if (RUN.luts) await runLuts();
    if (RUN.motion) await runMotion();
    if (RUN.broll) await runBroll();
    if (RUN.sfx) await runSfx();
  } finally {
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }

  console.log('\n==============================================================');
  console.log('  DONE — Summary');
  console.log('==============================================================');
  for (const s of summary) {
    console.log(`  [${s.status.padEnd(4)}] ${s.category.padEnd(6)} | ${s.label} (${s.detail})`);
  }
  console.log(`\nAll assets are ready in: ${OUT_ROOT}\n`);
}

main().catch((err) => {
  console.error('\n[FATAL]', err);
  process.exit(1);
});
