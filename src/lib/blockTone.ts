export type BlockTone = {
  label: string;
  chip: string;
  wash: string;
};

const tones: Record<string, BlockTone> = {
  start: {
    label: 'Start',
    chip: 'border-[#8a8175] bg-[#efe8dc] text-[#3f382f]',
    wash: 'bg-[#efe8dc]',
  },
  '4': {
    label: 'Block 4',
    chip: 'border-[#c45c26] bg-[#f8e4d4] text-[#6b2c0a]',
    wash: 'bg-[#f8e4d4]',
  },
  '8': {
    label: 'Block 8',
    chip: 'border-[#1d6a9a] bg-[#d9ebf7] text-[#0d3f5c]',
    wash: 'bg-[#d9ebf7]',
  },
  '16': {
    label: 'Block 16',
    chip: 'border-[#0e7c66] bg-[#d9f3ea] text-[#0c4a3a]',
    wash: 'bg-[#d9f3ea]',
  },
  '32': {
    label: 'Block 32',
    chip: 'border-[#a33b73] bg-[#f8e0ee] text-[#6d2349]',
    wash: 'bg-[#f8e0ee]',
  },
  '64': {
    label: 'Block 64',
    chip: 'border-[#b8860b] bg-[#f8efd4] text-[#6a4a08]',
    wash: 'bg-[#f8efd4]',
  },
  missed: {
    label: 'Not reached',
    chip: 'border-bad bg-bad-bg text-bad',
    wash: 'bg-bad-bg',
  },
};

export function toneFor(base: number | 'start' | 'missed'): BlockTone {
  return tones[String(base)] ?? tones.missed;
}
