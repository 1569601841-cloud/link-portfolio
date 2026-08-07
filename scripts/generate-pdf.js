import fs from 'fs';
import path from 'path';
import os from 'os';

const publicDir = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Use the original resume PDF maintained on the Desktop CV folder.
const sourcePath = path.join(os.homedir(), 'Desktop', 'CV', '林克檑简历202606.pdf');
const pdfPath = path.join(publicDir, '林克檑-个人简历.pdf');

if (!fs.existsSync(sourcePath)) {
  console.error('Source resume PDF not found:', sourcePath);
  console.error('Please place 林克檑简历202606.pdf in ~/Desktop/CV/ before building.');
  process.exit(1);
}

fs.copyFileSync(sourcePath, pdfPath);
console.log('Resume PDF copied successfully to:', pdfPath);
