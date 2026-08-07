import fs from 'fs';
import path from 'path';
import os from 'os';

const publicDir = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

const pdfPath = path.join(publicDir, '林克檑-个人简历.pdf');
const sourcePath = path.join(os.homedir(), 'Desktop', 'CV', '林克檑简历202606.pdf');

if (fs.existsSync(sourcePath)) {
  fs.copyFileSync(sourcePath, pdfPath);
  console.log('Resume PDF copied successfully to:', pdfPath);
} else if (fs.existsSync(pdfPath)) {
  console.log('Resume PDF already exists in public folder, skipping copy.');
} else {
  console.warn('Resume PDF not found. Build will continue without it.');
}
