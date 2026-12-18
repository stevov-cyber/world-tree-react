// src/types.ts

// Тип одной персоны (узла древа)
export interface Person {
    id: number;
    name: string;
    role: string;
    dates: string;
    birthYear?: number;     // ← ДОБАВЛЯЕМ: для логики таймлайна и сортировки
    deathYear?: number;     // ← ДОБАВЛЯЕМ: для логики таймлайна и сортировки
    bio: string;
    x: number;
    y: number;
}

// Тип союза (брака)
export interface Union {
    id: string;
    p1: number; // ID первого партнёра
    p2: number; // ID второго партнёра
    type: 'marriage' | 'mistress'; // Тип связи
    label: string; // Например: "Брак (771 г.)"
    x?: number; // Вычисляемая позиция
    y?: number;
}

// Тип связи (ребро графа)
export interface Edge {
    source: number | string; // ID персоны или союза
    target: number | string;
}

// Тип всего древа (структура данных)
export interface TreeData {
    nodes: Person[];
    unions: Union[];
    edges: Edge[];
}

// Тип для формы добавления персоны
export interface AddPersonForm {
    name: string;
    role: string;
    dates: string;
    bio: string;
    relation: '' | 'child' | 'spouse';
    fatherId: number | null;   // ← было parentId
    motherId: number | null;   // ← новое
    unionLabel: string;
}

// Тип для размера контейнера (используется в Minimap)
export interface ContainerSize {
    width: number;
    height: number;
}

// Тип для позиции (pan)
export interface Position {
    x: number;
    y: number;
}