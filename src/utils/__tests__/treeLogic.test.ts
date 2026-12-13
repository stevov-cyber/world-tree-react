// src/utils/__tests__/treeLogic.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { filterNodes, deleteNodeFromTree, addPersonToTree, findPath } from '../treeLogic';
import { Person, TreeData } from '../../types';

// === Мок-данные ===
const mockNodes: Person[] = [
    { id: 1, name: 'Карл Великий', role: 'Император', dates: '742-814', bio: '', x: 0, y: 0 },
    { id: 2, name: 'Хильдегарда', role: 'Королева', dates: '758-783', bio: '', x: 100, y: 0 },
    { id: 3, name: 'Людовик Благочестивый', role: 'Император', dates: '778-840', bio: '', x: 200, y: 200 },
    { id: 4, name: 'Пипин Горбатый', role: 'Сын', dates: '769-811', bio: '', x: 300, y: 200 },
];

const mockTreeData: TreeData = {
    nodes: mockNodes,
    unions: [
        { id: 'u1', p1: 1, p2: 2, type: 'marriage', label: 'Брак (771 г.)' },
    ],
    edges: [
        { source: 1, target: 'u1' },
        { source: 2, target: 'u1' },
        { source: 'u1', target: 3 },
        { source: 'u1', target: 4 },
    ],
};

// === Тесты для filterNodes ===
describe('filterNodes', () => {
    // Тест 1: Без фильтров — все ID
    it('возвращает все ID при пустых фильтрах', () => {
        const result = filterNodes(mockNodes, '', '');
        expect(result.size).toBe(4);
        expect(result.has(1)).toBe(true);
        expect(result.has(4)).toBe(true);
    });

    // Тест 2: Поиск по имени (регистронезависимый)
    it('фильтрует по имени (регистронезависимо)', () => {
        const result = filterNodes(mockNodes, 'карл', '');
        expect(result.size).toBe(1);
        expect(result.has(1)).toBe(true);
    });

    // Тест 3: Поиск по частичному совпадению
    it('находит по частичному совпадению имени', () => {
        const result = filterNodes(mockNodes, 'Людовик', '');
        expect(result.size).toBe(1);
        expect(result.has(3)).toBe(true);
    });

    // Тест 4: Фильтр по эпохе (век)
    it('фильтрует по эпохе (8 век = 700-е годы)', () => {
        const result = filterNodes(mockNodes, '', '8');
        // 742, 758, 778, 769 — все в 8 веке
        expect(result.size).toBe(4);
    });

    // Тест 5: Фильтр по эпохе (9 век)
    it('фильтрует по эпохе (9 век = 800-е годы)', () => {
        const result = filterNodes(mockNodes, '', '9');
        // 840 — в 9 веке, но даты начинаются в 8 веке
        // Math.ceil(840/100) = 9, но Math.ceil(778/100) = 8
        expect(result.size).toBe(0); // все начинаются в 8 веке
    });

    // Тест 6: Комбинация поиска и эпохи
    it('применяет оба фильтра одновременно', () => {
        const result = filterNodes(mockNodes, 'Карл', '8');
        expect(result.size).toBe(1);
        expect(result.has(1)).toBe(true);
    });

    // Тест 7: Пустой список nodes
    it('возвращает пустой Set для пустого списка', () => {
        const result = filterNodes([], 'Карл', '');
        expect(result.size).toBe(0);
    });

    // Тест 8: Ничего не найдено
    it('возвращает пустой Set при отсутствии совпадений', () => {
        const result = filterNodes(mockNodes, 'Наполеон', '');
        expect(result.size).toBe(0);
    });
});

// === Тесты для deleteNodeFromTree ===
describe('deleteNodeFromTree', () => {
    // Тест 9: Удаление персоны без связей
    it('удаляет персону без union\'ов', () => {
        const data: TreeData = {
            nodes: [{ id: 1, name: 'A', role: '', dates: '', bio: '', x: 0, y: 0 }],
            unions: [],
            edges: [],
        };
        const result = deleteNodeFromTree(data, 1);
        expect(result.nodes).toHaveLength(0);
    });

    // Тест 10: Удаление персоны с union'ом
    it('удаляет персону и связанные union\'ы', () => {
        const result = deleteNodeFromTree(mockTreeData, 1);
        expect(result.nodes).toHaveLength(3); // Карл удалён
        expect(result.unions).toHaveLength(0); // union u1 удалён
        expect(result.edges).toHaveLength(0); // все edges удалены
    });

    // Тест 11: Удаление ребёнка (не затрагивает родителей)
    it('удаляет ребёнка, оставляя родителей', () => {
        const result = deleteNodeFromTree(mockTreeData, 3);
        expect(result.nodes).toHaveLength(3); // Людовик удалён
        expect(result.unions).toHaveLength(1); // union u1 остался
        expect(result.edges).toHaveLength(3); // 2 от родителей + 1 к другому ребёнку
    });

    // Тест 12: Удаление несуществующей персоны
    it('не изменяет данные при удалении несуществующей персоны', () => {
        const result = deleteNodeFromTree(mockTreeData, 999);
        expect(result.nodes).toHaveLength(4);
        expect(result.unions).toHaveLength(1);
    });
});

// === Тесты для addPersonToTree ===
describe('addPersonToTree', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    // Тест 13: Добавление без связи
    it('добавляет персону без связи', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const data: TreeData = {
            nodes: [{ id: 1, name: 'A', role: '', dates: '', bio: '', x: 0, y: 0 }],
            unions: [],
            edges: [],
        };
        const result = addPersonToTree(data, {
            name: 'B',
            role: 'Сын',
            dates: '800-850',
            bio: '',
            relation: '',
            parentId: null,
            unionLabel: '',
        });
        expect(result.nodes).toHaveLength(2);
        expect(result.nodes[1].name).toBe('B');
        expect(result.unions).toHaveLength(0);
    });

    // Тест 14: Добавление как супруг
    it('создаёт новый union при добавлении супруга', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        vi.spyOn(Date, 'now').mockReturnValue(1000);
        const data: TreeData = {
            nodes: [{ id: 1, name: 'A', role: '', dates: '', bio: '', x: 0, y: 0 }],
            unions: [],
            edges: [],
        };
        const result = addPersonToTree(data, {
            name: 'B',
            role: 'Жена',
            dates: '800-850',
            bio: '',
            relation: 'spouse',
            parentId: 1,
            unionLabel: 'Брак (800 г.)',
        });
        expect(result.nodes).toHaveLength(2);
        expect(result.unions).toHaveLength(1);
        expect(result.unions[0].label).toBe('Брак (800 г.)');
        expect(result.edges).toHaveLength(2); // A → union, B → union
    });

    // Тест 15: Добавление как ребёнок с существующим union'ом
    it('добавляет edge от существующего union\'а к ребёнку', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const data: TreeData = {
            nodes: [
                { id: 1, name: 'A', role: '', dates: '', bio: '', x: 0, y: 0 },
                { id: 2, name: 'B', role: '', dates: '', bio: '', x: 100, y: 0 },
            ],
            unions: [{ id: 'u1', p1: 1, p2: 2, type: 'marriage', label: 'Брак' }],
            edges: [
                { source: 1, target: 'u1' },
                { source: 2, target: 'u1' },
            ],
        };
        const result = addPersonToTree(data, {
            name: 'C',
            role: 'Ребёнок',
            dates: '800-850',
            bio: '',
            relation: 'child',
            parentId: 1,
            unionLabel: '',
        });
        expect(result.nodes).toHaveLength(3);
        expect(result.unions).toHaveLength(1); // union не дублируется
        expect(result.edges).toHaveLength(3); // +1 edge от union'а к ребёнку
    });

    // Тест 16: Добавление как ребёнок без существующего union'а
    it('создаёт новый union при добавлении ребёнка без существующего союза', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        vi.spyOn(Date, 'now').mockReturnValue(2000);
        const data: TreeData = {
            nodes: [{ id: 1, name: 'A', role: '', dates: '', bio: '', x: 0, y: 0 }],
            unions: [],
            edges: [],
        };
        const result = addPersonToTree(data, {
            name: 'B',
            role: 'Ребёнок',
            dates: '800-850',
            bio: '',
            relation: 'child',
            parentId: 1,
            unionLabel: '',
        });
        expect(result.nodes).toHaveLength(2);
        expect(result.unions).toHaveLength(1); // создан новый union
        expect(result.unions[0].label).toBe('Родительский союз');
        expect(result.edges).toHaveLength(3); // A → union, B → union, union → B
    });

    // Тест 17: Позиция ребёнка относительно родителя
    it('размещает ребёнка рядом с родителем', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const data: TreeData = {
            nodes: [{ id: 1, name: 'A', role: '', dates: '', bio: '', x: 100, y: 200 }],
            unions: [],
            edges: [],
        };
        const result = addPersonToTree(data, {
            name: 'B',
            role: 'Ребёнок',
            dates: '',
            bio: '',
            relation: 'child',
            parentId: 1,
            unionLabel: '',
        });
        expect(result.nodes[1].x).toBe(350); // 100 + 250
        expect(result.nodes[1].y).toBe(550); // 200 + 350
    });
});

// === Тесты для findPath ===
describe('findPath', () => {
    // Мок-данные для тестов BFS
    const bfsTreeData: TreeData = {
        nodes: [
            { id: 1, name: 'Карл', role: '', dates: '742-814', bio: '', x: 0, y: 0 },
            { id: 2, name: 'Хильдегарда', role: '', dates: '758-783', bio: '', x: 100, y: 0 },
            { id: 3, name: 'Людовик', role: '', dates: '778-840', bio: '', x: 200, y: 200 },
            { id: 4, name: 'Пипин', role: '', dates: '769-811', bio: '', x: 300, y: 200 },
            { id: 5, name: 'Карл Лысый', role: '', dates: '823-877', bio: '', x: 400, y: 400 },
        ],
        unions: [
            { id: 'u1', p1: 1, p2: 2, type: 'marriage', label: 'Брак Карла и Хильдегарды' },
            { id: 'u2', p1: 3, p2: 5, type: 'marriage', label: 'Брак Людовика' },
        ],
        edges: [
            { source: 1, target: 'u1' },
            { source: 2, target: 'u1' },
            { source: 'u1', target: 3 },
            { source: 'u1', target: 4 },
            { source: 3, target: 'u2' },
            { source: 5, target: 'u2' },
            { source: 'u2', target: 5 },
        ],
    };

    // Тест 1: Путь от персоны к самой себе
    it('возвращает массив с одним ID, если fromId === toId', () => {
        const result = findPath(bfsTreeData, 1, 1);
        expect(result).toEqual([1]);
    });

    // Тест 2: Путь между супругами (через union)
    it('находит путь между супругами', () => {
        const result = findPath(bfsTreeData, 1, 2);
        expect(result).toEqual([1, 2]);
    });

    // Тест 3: Путь от родителя к ребёнку
    it('находит путь от родителя к ребёнку', () => {
        const result = findPath(bfsTreeData, 1, 3);
        expect(result).toEqual([1, 3]);
    });

    // Тест 4: Путь между дальними родственниками
    it('находит путь между дедом и внуком', () => {
        const result = findPath(bfsTreeData, 1, 5);
        expect(result).toEqual([1, 3, 5]);
    });

    // Тест 5: Путь в обратном направлении
    it('находит путь в обратном направлении', () => {
        const result = findPath(bfsTreeData, 5, 1);
        expect(result).toEqual([5, 3, 1]);
    });

    // Тест 6: Путь между несвязанными персонами
    it('возвращает null, если пути нет', () => {
        const disconnectedData: TreeData = {
            nodes: [
                { id: 1, name: 'A', role: '', dates: '', bio: '', x: 0, y: 0 },
                { id: 2, name: 'B', role: '', dates: '', bio: '', x: 100, y: 0 },
            ],
            unions: [],
            edges: [],
        };
        const result = findPath(disconnectedData, 1, 2);
        expect(result).toBeNull();
    });

    // Тест 7: Путь между братом и сестрой (через общего родителя)
    it('находит путь между siblings', () => {
        const result = findPath(bfsTreeData, 3, 4);
        expect(result).toEqual([3, 4]);
    });
});