const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Source icon
const SOURCE = path.join(__dirname, '..', '..', '..', '..', '.gemini', 'antigravity', 'brain', '0f3b75a0-da87-4d50-842f-2d683600b775', 'brgy_lagao_appicon_1778682603959.png');
const RES_DIR = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

// Android mipmap sizes
const sizes = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192,
};

// Install sharp
console.log('Installing sharp...');
execSync('npm install sharp --no-save', { cwd: __dirname, stdio: 'inherit' });

const sharp = require('sharp');

async function resize() {
  for (const [folder, size] of Object.entries(sizes)) {
    const dir = path.join(RES_DIR, folder);
    
    // ic_launcher.png
    await sharp(SOURCE).resize(size, size).png().toFile(path.join(dir, 'ic_launcher.png'));
    console.log(`✓ ${folder}/ic_launcher.png (${size}x${size})`);
    
    // ic_launcher_round.png
    await sharp(SOURCE).resize(size, size).png().toFile(path.join(dir, 'ic_launcher_round.png'));
    console.log(`✓ ${folder}/ic_launcher_round.png (${size}x${size})`);
    
    // ic_launcher_foreground.png (needs to be larger for adaptive icon - 108dp)
    const fgSize = Math.round(size * 108 / 48);
    await sharp(SOURCE).resize(fgSize, fgSize).png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
    console.log(`✓ ${folder}/ic_launcher_foreground.png (${fgSize}x${fgSize})`);
  }
  console.log('\n🎉 All icons replaced! Rebuild your APK now.');
}

resize().catch(console.error);
