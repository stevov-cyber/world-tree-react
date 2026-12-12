// src/utils/generations.ts

import { PersonNode } from '../types';

// Извлекаем год рождения из строки дат
export function getBirthYear(dates: string): number | null {
    if (!dates) return null;
    const match = dates.match(/(\d{3,4})/);
    return match ? parseInt(match[1]) : null;
}

// Вычисляем поколение относительно Карла Великого (742 год = поколение 0)
const REFERENCE_YEAR = 742;
const GENERATION_LENGTH = 30;

export function getGeneration(node: PersonNode): number {
    const birthYear = getBirthYear(node.dates);
    if (birthYear === null) return 0;
    return Math.round((birthYear - REFERENCE_YEAR) / GENERATION_LENGTH);
}

// Палитра цветов по поколениям
export const GENERATION_COLORS: Record<number, { bg: string; border: string; label: string }> = {
    '-5': { bg: '#2d1b4e', border: '#6b3fa0', label: 'Прапрадеды (VI в.)' },
    '-4': { bg: '#3d1f6d', border: '#8b5fbf', label: 'Прадеды (нач. VII в.)' },
    '-3': { bg: '#1f3d6d', border: '#5f8fbf', label: 'Деды (сер. VII в.)' },
    '-2': { bg: '#1f5d6d', border: '#5fbfbf', label: 'Праотцы (кон. VII в.)' },
    '-1': { bg: '#1f6d4d', border: '#5fbf8f', label: 'Родители (нач. VIII в.)' },
    '0':  { bg: '#6d5d1f', border: '#d4af37', label: 'Карл и современники (сер. VIII в.)' },
    '1':  { bg: '#6d3d1f', border: '#bf7f5f', label: 'Дети (кон. VIII в.)' },
    '2':  { bg: '#6d1f1f', border: '#bf5f5f', label: 'Внуки (нач. IX в.)' },
    '3':  { bg: '#5d1f3d', border: '#bf5f8f', label: 'Правнуки (сер. IX в.)' },
};

// Фолбэк для поколений вне диапазона
export function getGenerationColor(gen: number) {
    const key = gen.toString();
    if (GENERATION_COLORS[key]) return GENERATION_COLORS[key];
    
    // Для очень далёких поколений — интерполяция
    if (gen < -5) return GENERATION_COLORS['-5'];
    if (gen > 3) return GENERATION_COLORS['3'];
    return GENERATION_COLORS['0'];
}

// Получаем CSS-класс для карточки
export function getGenerationClass(gen: number): string {
    return `gen-${gen}`;
}