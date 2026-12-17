import { describe, it, expect, vi, beforeEach } from 'vitest';

// Подменяем модуль supabase ДО импорта db
vi.mock('../supabase', () => ({
  supabase: { from: vi.fn() },
}));

import { supabase } from '../supabase';
import { loadTree } from '../db';

const mockFrom = supabase.from as ReturnType<typeof vi.fn>;

// Хелпер: делает цепочку .select() → Promise<{data,error}>
const chain = (data: any, error: any = null) => ({
  select: vi.fn().mockResolvedValue({ data, error }),
});

// Раздать моки по именам таблиц
const route = (persons: any, unions: any, edges: any) => {
  mockFrom.mockImplementation((table: string) => {
    if (table === 'persons') return chain(persons);
    if (table === 'unions') return chain(unions);
    if (table === 'edges') return chain(edges);
    return chain([]);
  });
};

describe('db.loadTree', () => {
  beforeEach(() => vi.clearAllMocks());

  it('маппит строку persons в Person (status → role, birth_year → birthYear)', async () => {
    route([{ id: 1, name: 'Карл', status: 'Император', dates: '742–814', bio: 'x', x: 10, y: 20, birth_year: 742, death_year: 814 }], [], []);
    const tree = await loadTree();
    expect(tree.nodes[0].role).toBe('Император');
    expect(tree.nodes[0].birthYear).toBe(742);
    expect(tree.nodes[0].deathYear).toBe(814);
  });

  it('парсит edge: число → number, \'u...\' → строка', async () => {
    route([], [], [{ source: '101', target: 'u101' }]);
    const tree = await loadTree();
    expect(tree.edges[0].source).toBe(101);
    expect(tree.edges[0].target).toBe('u101');
  });

  it('бросает исключение при ошибке загрузки persons', async () => {
    route(null, [], null);
    // persons вернул error
    mockFrom.mockImplementation((table: string) =>
      table === 'persons' ? chain(null, { message: 'boom' }) : chain([])
    );
    await expect(loadTree()).rejects.toThrow('persons: boom');
  });

  it('возвращает пустые массивы, если данных нет (null)', async () => {
    mockFrom.mockImplementation(() => chain(null, null));
    const tree = await loadTree();
    expect(tree.nodes).toEqual([]);
    expect(tree.unions).toEqual([]);
    expect(tree.edges).toEqual([]);
  });

  it('не делает последовательных запросов — все три параллельны', async () => {
    route([], [], []);
    await loadTree();
    expect(mockFrom).toHaveBeenCalledTimes(3);
  });
});