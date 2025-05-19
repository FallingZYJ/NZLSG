import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import archiver from 'archiver';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create dist directory if it doesn't exist
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Create simple placeholder icons if they don't exist
const iconSizes = [16, 48, 128];
const iconsDir = path.join(__dirname, 'icons');

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Path for the output zip file
const output = fs.createWriteStream(path.join(distDir, 'citeright-extension.zip'));
const archive = archiver('zip', {
  zlib: { level: 9 } // Maximum compression
});

// Listen for errors
archive.on('error', function(err) {
  throw err;
});

// Pipe archive data to the output file
archive.pipe(output);

// Files to include in the extension package
const filesToInclude = [
  'manifest.json',
  'popup.html',
  'popup.js',
  'popup.css',
  'content.js',
  'background.js',
  'settings.html',
  'settings.js',
  'history.html',
  'history.js',
  'login.html',
  'login.js',
  'README.md'
];

// Add icon files 
iconSizes.forEach(size => {
  const iconPath = path.join(__dirname, `icons/icon${size}.png`);
  if (fs.existsSync(iconPath)) {
    archive.file(iconPath, { name: `icons/icon${size}.png` });
  } else {
    // If icon files not found, they'll be provided by the browser extension store
    console.warn(`Note: Using placeholder for icon file: ${iconPath}`);
  }
});

// Add all files to the archive
filesToInclude.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    archive.file(filePath, { name: file });
  } else {
    console.warn(`Warning: File not found: ${filePath}`);
  }
});

// Finalize the archive
archive.finalize();

output.on('close', function() {
  console.log(`Extension packaging complete! Output: dist/citeright-extension.zip (${archive.pointer()} bytes)`);
});

// Handle archive warnings
archive.on('warning', function(err) {
  if (err.code === 'ENOENT') {
    console.warn('Warning during archiving:', err);
  } else {
    throw err;
  }
});