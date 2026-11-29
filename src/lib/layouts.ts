import data from '../layouts.json';

export type LayoutId = 'grid' | 'strip' | 'polaroid' | 'overlap';
export interface Slot { x: number; y: number; w: number; h: number; rot: number; mat: [number, number, number, number] }
export interface Layout { name: string; titleY: number; subtitleY: number; dateY: number; slots: Slot[] }

export const BASE = data.base as { w: number; h: number };
export const LAYOUTS = data.layouts as unknown as Record<LayoutId, Layout>;
export const LAYOUT_IDS = Object.keys(LAYOUTS) as LayoutId[];
