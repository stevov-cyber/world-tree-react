import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../supabase', () => ({
  supabase: { from: vi.fn() },
}));

import { supabase } from '../supabase';
import { loadTree, addPerson, deletePerson, updatePersonPosition } from '../db';

const mockFrom = (supabase as any).from as ReturnType<typeof vi.fn>;

const chain = (data: any, error: any = null) => ({
  select: vi.fn().mockResolvedValue({ data, error }),
});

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
    route(
      [
        {
          id: 1,
          name: 'Карл',
          status: 'Император',
          dates: '742–814',
          bio: 'x',
          x: 10,
          y: 20,
          birth_year: 742,
          death_year: 814,
        },
      ],
      [],
      []
    );
    const tree = await loadTree();
    expect(tree!.nodes[0].role).toBe('Император');
    expect(tree!.nodes[0].birthYear).toBe(742);
    expect(tree!.nodes[0].deathYear).toBe(814);
  });

  it('парсит edge: число → number, u-строка → строка', async () => {
    route([], [], [{ source: '101', target: 'u101' }]);
    const tree = await loadTree();
    expect(tree!.edges[0].source).toBe(101);
    expect(tree!.edges[0].target).toBe('u101');
  });

  it('бросает исключение при ошибке загрузки persons', async () => {
    mockFrom.mockImplementation((table: string) =>
      table === 'persons' ? chain(null, { message: 'boom' }) : chain([])
    );
    await expect(loadTree()).rejects.toThrow('persons: boom');
  });

  it('возвращает пустые массивы, если данных нет (null)', async () => {
    mockFrom.mockImplementation(() => chain(null, null));
    const tree = await loadTree();
    expect(tree!.nodes).toEqual([]);
    expect(tree!.unions).toEqual([]);
    expect(tree!.edges).toEqual([]);
  });

  it('не делает последовательных запросов — все три параллельны', async () => {
    route([], [], []);
    await loadTree();
    expect(mockFrom).toHaveBeenCalledTimes(3);
  });
});

describe('db.addPerson', () => {
  beforeEach(() => vi.clearAllMocks());

  it('вставляет персону и возвращает её с id', async () => {
    const returned = {
      id: 999,
      name: 'Новый',
      status: 'Король',
      dates: '800–850',
      bio: '',
      x: 100,
      y: 200,
    };
    const chainable = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: returned, error: null }),
    };
    mockFrom.mockReturnValue(chainable);

    const person = await addPerson({
      name: 'Новый',
      role: 'Король',
      dates: '800–850',
      bio: '',
      x: 100,
      y: 200,
    });
    expect(person.id).toBe(999);
    expect(chainable.insert).toHaveBeenCalledWith([
      {
        name: 'Новый',
        status: 'Король',
        dates: '800–850',
        bio: '',
        x: 100,
        y: 200,
        birth_year: undefined,
        death_year: undefined,
      },
    ]);
  });

  it('бросает ошибку при неудачном insert', async () => {
    const chainable = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: { message: 'fail' } }),
    };
    mockFrom.mockReturnValue(chainable);
    await expect(
      addPerson({ name: 'X', role: '', dates: '', bio: '', x: 0, y: 0 })
    ).rejects.toThrow('addPerson: fail');
  });

  it('создает union и edges для child с обоими родителями', async () => {
    const returned = { id: 999, name: 'Ребёнок', status: '', dates: '', bio: '', x: 0, y: 0 };
    const mockInsert = vi.fn().mockReturnThis();
    const mockSelect = vi.fn().mockReturnThis();
    const mockSingle = vi.fn().mockResolvedValue({ data: returned, error: null });
    const mockOr = vi.fn().mockResolvedValue({ data: [], error: null });

    mockFrom.mockImplementation((table: string) => {
      if (table === 'persons') {
        return { insert: mockInsert, select: mockSelect, single: mockSingle };
      }
      if (table === 'unions') {
        return { insert: mockInsert, select: mockSelect, or: mockOr };
      }
      if (table === 'edges') {
        return { insert: mockInsert, or: mockOr };
      }
      return { insert: mockInsert };
    });

    await addPerson({
      name: 'Ребёнок',
      role: '',
      dates: '',
      bio: '',
      x: 0,
      y: 0,
      relation: 'child',
      fatherId: 110,
      motherId: 111,
    });

    expect(mockInsert).toHaveBeenCalledWith([
      { id: expect.stringMatching(/^u\d+$/), p1: 110, p2: 111, type: 'marriage', label: 'Родительский союз' },
    ]);
  });
});

describe('db.deletePerson', () => {
  beforeEach(() => vi.clearAllMocks());

  it('удаляет персону и связанные unions/edges', async () => {
    mockFrom.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      or: vi.fn().mockResolvedValue({ data: [{ id: 'u1' }], error: null }),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: null }),
      in: vi.fn().mockResolvedValue({ error: null }),
    });

    await deletePerson(123);
    expect(mockFrom).toHaveBeenCalledWith('persons');
    expect(mockFrom).toHaveBeenCalledWith('unions');
    expect(mockFrom).toHaveBeenCalledWith('edges');
  });
});

describe('db.updatePersonPosition', () => {
  beforeEach(() => vi.clearAllMocks());

  it('обновляет x,y персоны', async () => {
    const mockUpdate = vi.fn().mockReturnThis();
    const mockEq = vi.fn().mockResolvedValue({ error: null });
    mockFrom.mockReturnValue({ update: mockUpdate, eq: mockEq });

    await updatePersonPosition(123, 500, 600);
    expect(mockUpdate).toHaveBeenCalledWith({ x: 500, y: 600 });
    expect(mockEq).toHaveBeenCalledWith('id', 123);
  });

  it('бросает ошибку при неудачном update', async () => {
    mockFrom.mockReturnValue({
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: { message: 'fail' } }),
    });
    await expect(updatePersonPosition(123, 0, 0)).rejects.toThrow(
      'updatePersonPosition: fail'
    );
  });
});