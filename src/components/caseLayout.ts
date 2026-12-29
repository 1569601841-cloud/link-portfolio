import type { CaseLayoutEntry, ExperimentItem, ProjectItem, ProjectMediaItem } from '../types';

export type CaseBlock = (ProjectMediaItem | { type: 'text'; id: string; text: string }) & { half?: boolean };

export function readCaseLayout(item: ProjectItem | ExperimentItem): CaseBlock[] {
  const media = item.mediaItems ?? [];
  if (!item.caseLayout?.length) {
    return media.map((entry, index) => ({ ...entry, half: index > 0 }));
  }

  const available = new Map(media.map(entry => [entry.id, entry]));
  const blocks: CaseBlock[] = [];
  for (const { id, text, half } of item.caseLayout) {
    if (typeof text === 'string') {
      blocks.push({ type: 'text', id, text, half });
    } else {
      const entry = available.get(id);
      if (entry) blocks.push({ ...entry, half });
      available.delete(id);
    }
  }
  return [...blocks, ...available.values()];
}

export function writeCaseLayout(blocks: CaseBlock[]) {
  const mediaItems: ProjectMediaItem[] = [];
  const caseLayout: CaseLayoutEntry[] = [];
  for (const { half = false, ...entry } of blocks) {
    if (entry.type === 'text') {
      if (entry.text.trim()) caseLayout.push({ id: entry.id, text: entry.text, half });
    } else {
      mediaItems.push(entry);
      caseLayout.push({ id: entry.id, half });
    }
  }
  return { mediaItems, caseLayout };
}
