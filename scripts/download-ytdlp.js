#!/usr/bin/env node

const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const YTDLP_VERSION = 'latest';
const BIN_DIR = path.join(__dirname, '..', 'bin');

function getDownloadUrl() {
  const platform = process.platform;
  
  if (platform === 'win32') {
    return 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe';
  } else if (platform === 'darwin') {
    return 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos';
  } else {
    return 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp';
  }
}

function getBinaryName() {
  return process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp';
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
      fs.unlinkSync(dest);
      reject(err);
    });
  });
}

async function main() {
  try {
    if (!fs.existsSync(BIN_DIR)) {
      fs.mkdirSync(BIN_DIR, { recursive: true });
    }
    
    const binaryName = getBinaryName();
    const binaryPath = path.join(BIN_DIR, binaryName);
    
    if (fs.existsSync(binaryPath)) {
      console.log(`Removing old ${binaryName}...`);
      fs.unlinkSync(binaryPath);
    }
    
    const downloadUrl = getDownloadUrl();
    await download(downloadUrl, binaryPath);
    
    if (process.platform !== 'win32') {
      console.log('Setting executable permissions...');
      fs.chmodSync(binaryPath, 0o755);
    }
    
    console.log(`✓ yt-dlp downloaded successfully to ${binaryPath}`);
    
    try {
      const version = execSync(`"${binaryPath}" --version`, { encoding: 'utf8' }).trim();
      console.log(`✓ yt-dlp version: ${version}`);
    } catch (err) {
      console.warn('Could not verify yt-dlp version');
    }
  } catch (error) {
    console.error('Error downloading yt-dlp:', error.message);
    process.exit(1);
  }
}

main();
