// src/utils/__tests__/generations.test.ts

import { describe, it, expect } from 'vitest';
import {
    getBirthYear,
    getGeneration,
    getGenerationClass,
    getGenerationColor,
    GENERATION_COLORS,
} from '../generations';
import { Person } from '../../types';

// === Тесты для getBirthYear ===
describe('getBirthYear', () => {
    it('должен извлечь год из строки "742-814"', () => {
        expect(getBirthYear('742-814')).toBe(742);
    });

    it('должен извлечь год из строки с "~" и "?"', () => {
        expect(getBirthYear('~742-?814')).toBe(742);
    });

    it('должен вернуть null для пустой строки', () => {
        expect(getBirthYear('')).toBeNull();
    });

    it('должен вернуть null для строки без цифр', () => {
        expect(getBirthYear('нет данных')).toBeNull();
    });

    it('должен извлечь 3-значный год (например, "72-78")', () => {
        // 72 — это 2 цифры, не подходит под \d{3,4}
        expect(getBirthYear('72-78')).toBeNull();
    });

    it('должен извлечь первый год, если их несколько', () => {
        expect(getBirthYear('742-814')).toBe(742);
    });
});

// === Тесты для getGeneration ===
describe('getGeneration', () => {
    // Хелпер: создаёт мок-персону с нужными датами
    const makePerson = (dates: string): Person => ({
        id: 1,
        name: 'Тест',
        role: 'Тест',
        dates,
        bio: 'Тестовая биография',
        x: 0,
        y: 0,
    });

    it('должен вернуть 0 для Карла Великого (742 год)', () => {
        expect(getGeneration(makePerson('742-814'))).toBe(0);
    });

    it('должен вернуть -1 для родителя (~712 год)', () => {
        // (712 - 742) / 30 = -1
        expect(getGeneration(makePerson('712-768'))).toBe(-1);
    });

    it('должен вернуть 1 для ребёнка (~772 год)', () => {
        // (772 - 742) / 30 = 1
        expect(getGeneration(makePerson('772-840'))).toBe(1);
    });

    it('должен вернуть 0 для персоны без дат', () => {
        expect(getGeneration(makePerson(''))).toBe(0);
    });

    it('должен вернуть 2 для внука (~802 год)', () => {
        // (802 - 742) / 30 = 2
        expect(getGeneration(makePerson('802-844'))).toBe(2);
    });

    it('должен вернуть -2 для праотца (~682 год)', () => {
        // (682 - 742) / 30 = -2
        expect(getGeneration(makePerson('682-737'))).toBe(-2);
    });
});

// === Тесты для getGenerationClass ===
describe('getGenerationClass', () => {
    it('должен вернуть класс "gen-0" для поколения 0', () => {
        expect(getGenerationClass(0)).toBe('gen-0');
    });

    it('должен вернуть класс "gen-2" для поколения 2', () => {
        expect(getGenerationClass(2)).toBe('gen-2');
    });

    it('должен вернуть класс "gen--1" для поколения -1', () => {
        expect(getGenerationClass(-1)).toBe('gen--1');
    });
});

// === Тесты для getGenerationColor ===
describe('getGenerationColor', () => {
    it('должен вернуть цвет для поколения 0', () => {
        const color = getGenerationColor(0);
        expect(color).toBe(GENERATION_COLORS['0']);
        expect(color.border).toBe('#d4af37');
    });

    it('должен вернуть фолбэк для поколения 10 (больше 3)', () => {
        const color = getGenerationColor(10);
        expect(color).toBe(GENERATION_COLORS['3']);
    });

    it('должен вернуть фолбэк для поколения -10 (меньше -5)', () => {
        const color = getGenerationColor(-10);
        expect(color).toBe(GENERATION_COLORS['-5']);
    });
});