#!/usr/bin/env node

const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const BIN_DIR = path.join(__dirname, '..', 'bin');

function getDownloadUrl() {
  const platform = process.platform;
  const arch = process.arch;
  
  if (platform === 'win32') {
    return 'https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip';
  } else if (platform === 'darwin') {
    return 'https://evermeet.cx/ffmpeg/getrelease/zip';
  } else {
    if (arch === 'arm64' || arch === 'aarch64') {
      return 'https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-linuxarm64-gpl.tar.xz';
    } else {
      return 'https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-linux64-gpl.tar.xz';
    }
  }
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    console.log(`Downloading ${url}...`);
    
    const file = fs.createWriteStream(dest);
    
    https.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        file.close();
        fs.unlinkSync(dest);
        return download(response.headers.location, dest).then(resolve).catch(reject);
      }
      
      if (response.statusCode !== 200) {
        file.close();
        fs.unlinkSync(dest);
        return reject(new Error(`Failed to download: ${response.statusCode}`));
      }
      
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      if (fs.existsSync(dest)) {
        fs.unlinkSync(dest);
      }
      reject(err);
    });
  });
}

function extractZip(zipPath, destDir) {
  console.log('Extracting zip...');
  const AdmZip = require('adm-zip');
  const zip = new AdmZip(zipPath);
  zip.extractAllTo(destDir, true);
}

function extractTarXz(tarPath, destDir) {
  console.log('Extracting tar.xz...');
  execSync(`tar -xf "${tarPath}" -C "${destDir}"`, { stdio: 'inherit' });
}

function findFfmpegBinary(dir) {
  const files = fs.readdirSync(dir, { recursive: true, withFileTypes: true });
  
  for (const file of files) {
    if (file.isFile()) {
      const name = file.name.toLowerCase();
      if (name === 'ffmpeg' || name === 'ffmpeg.exe') {
        return path.join(file.path || file.parentPath || dir, file.name);
      }
    }
  }
  
  function searchDir(searchPath) {
    const entries = fs.readdirSync(searchPath, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(searchPath, entry.name);
      if (entry.isDirectory()) {
        const result = searchDir(fullPath);
        if (result) return result;
      } else if (entry.name.toLowerCase() === 'ffmpeg' || entry.name.toLowerCase() === 'ffmpeg.exe') {
        return fullPath;
      }
    }
    return null;
  }
  
  return searchDir(dir);
}

async function main() {
  try {
    if (!fs.existsSync(BIN_DIR)) {
      fs.mkdirSync(BIN_DIR, { recursive: true });
    }
    
    const platform = process.platform;
    const downloadUrl = getDownloadUrl();
    const tempDir = path.join(__dirname, '..', 'temp-ffmpeg');
    
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const isZip = downloadUrl.includes('.zip');
    const archivePath = path.join(tempDir, isZip ? 'ffmpeg.zip' : 'ffmpeg.tar.xz');
    
    await download(downloadUrl, archivePath);
    
    if (isZip) {
      try {
        extractZip(archivePath, tempDir);
      } catch (err) {
        console.log('adm-zip not available, trying system unzip...');
        if (platform === 'win32') {
          execSync(`powershell -command "Expand-Archive -Path '${archivePath}' -DestinationPath '${tempDir}' -Force"`, { stdio: 'inherit' });
        } else {
          execSync(`unzip -o "${archivePath}" -d "${tempDir}"`, { stdio: 'inherit' });
        }
      }
    } else {
      extractTarXz(archivePath, tempDir);
    }
    
    const ffmpegBinary = findFfmpegBinary(tempDir);
    
    if (!ffmpegBinary) {
      throw new Error('Could not find ffmpeg binary in extracted files');
    }
    
    console.log(`Found ffmpeg at: ${ffmpegBinary}`);
    
    const binaryName = platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
    const destPath = path.join(BIN_DIR, binaryName);
    
    if (fs.existsSync(destPath)) {
      fs.unlinkSync(destPath);
    }
    
    fs.copyFileSync(ffmpegBinary, destPath);
    
    if (platform !== 'win32') {
      fs.chmodSync(destPath, 0o755);
    }
    
    fs.rmSync(tempDir, { recursive: true, force: true });
    
    console.log(`✓ ffmpeg installed successfully to ${destPath}`);
    
    try {
      const version = execSync(`"${destPath}" -version`, { encoding: 'utf8' }).split('\n')[0];
      console.log(`✓ ${version}`);
    } catch (err) {
      console.warn('Could not verify ffmpeg version');
    }
  } catch (error) {
    console.error('Error downloading ffmpeg:', error.message);
    process.exit(1);
  }
}

main();
