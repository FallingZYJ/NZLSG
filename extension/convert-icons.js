import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const iconSizes = [16, 48, 128];

async function convertSvgToPng() {
  try {
    for (const size of iconSizes) {
      const svgPath = path.join(__dirname, `icons/icon${size}.svg`);
      const pngPath = path.join(__dirname, `icons/icon${size}.png`);
      
      if (fs.existsSync(svgPath)) {
        console.log(`Converting ${svgPath} to PNG...`);
        
        // Read SVG file
        const svgBuffer = fs.readFileSync(svgPath);
        
        // Convert SVG to PNG with same dimensions
        await sharp(svgBuffer)
          .resize(size, size)
          .png()
          .toFile(pngPath);
          
        console.log(`Successfully created ${pngPath}`);
      } else {
        console.warn(`Warning: SVG file not found at ${svgPath}`);
      }
    }
    console.log('All icons converted successfully!');
  } catch (error) {
    console.error('Error converting icons:', error);
  }
}

convertSvgToPng();