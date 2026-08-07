import { playClickSound } from './soundEffects';

export const downloadResumePdf = () => {
  playClickSound();
  const link = document.createElement('a');
  link.href = import.meta.env.BASE_URL + '林克檑-个人简历.pdf';
  link.download = '林克檑-个人简历.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
