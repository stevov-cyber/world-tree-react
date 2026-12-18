// src/lib/db.ts
import { supabase } from './supabase';
import { TreeData, Person, Union } from '../types';

type Edge = TreeData['edges'][number];

function rowToPerson(row: any): Person {
  return {
    id: row.id,
    name: row.name,
    role: row.status ?? '',
    dates: row.dates ?? '',
    bio: row.bio ?? '',
    x: row.x,
    y: row.y,
    birthYear: row.birth_year ?? undefined,
    deathYear: row.death_year ?? undefined,
  };
}

function rowToUnion(row: any): Union {
  return { id: row.id, p1: row.p1, p2: row.p2, type: row.type, label: row.label };
}

function parseRef(v: string): number | string {
  return v.startsWith('u') ? v : Number(v);
}

function rowToEdge(row: any): Edge {
  return { source: parseRef(row.source), target: parseRef(row.target) };
}

/**
 * Читает дерево из Supabase.
 * Если клиент не инициализирован (нет env) — возвращает null.
 * Компонент FamilyTree использует defaultData как fallback.
 */
export async function loadTree(): Promise<TreeData | null> {
  if (!supabase) return null;

  const [pRes, uRes, eRes] = await Promise.all([
    supabase.from('persons').select('*'),
    supabase.from('unions').select('*'),
    supabase.from('edges').select('*'),
  ]);

  if (pRes.error) throw new Error('persons: ' + pRes.error.message);
  if (uRes.error) throw new Error('unions: ' + uRes.error.message);
  if (eRes.error) throw new Error('edges: ' + eRes.error.message);

  return {
    nodes: (pRes.data ?? []).map(rowToPerson),
    unions: (uRes.data ?? []).map(rowToUnion),
    edges: (eRes.data ?? []).map(rowToEdge),
  };
}

export async function addPerson(
  person: Omit<Person, 'id'> & {
    relation?: string;
    fatherId?: number | null;
    motherId?: number | null;
    unionLabel?: string | null;
  }
): Promise<Person> {
  if (!supabase) throw new Error('Supabase not initialized');

  const { data, error } = await supabase
    .from('persons')
    .insert([
      {
        name: person.name,
        status: person.role,
        dates: person.dates,
        bio: person.bio,
        x: person.x,
        y: person.y,
        birth_year: person.birthYear,
        death_year: person.deathYear,
      },
    ])
    .select()
    .single();

  if (error) throw new Error('addPerson: ' + error.message);
  if (!data) throw new Error('addPerson: no data returned');

  const newPerson = rowToPerson(data);

  // === ЛОГИКА ДЛЯ 'child' ===
  if (person.relation === 'child') {
    const fatherId = person.fatherId;
    const motherId = person.motherId;

    if (fatherId && motherId) {
      // Оба родителя указаны — ищем существующий union
      const { data: existingUnions } = await supabase
        .from('unions')
        .select('*')
        .or(`and(p1.eq.${fatherId},p2.eq.${motherId}),and(p1.eq.${motherId},p2.eq.${fatherId})`);

      let unionId: string;
      if (existingUnions && existingUnions.length > 0) {
        // Нашли union — используем его
        unionId = existingUnions[0].id;
      } else {
        // Union не найден — создаём новый
        const newUnionId = 'u' + Date.now();
        const { error: unionError } = await supabase.from('unions').insert([
          {
            id: newUnionId,
            p1: fatherId,
            p2: motherId,
            type: 'marriage',
            label: 'Родительский союз',
          },
        ]);
        if (unionError) throw new Error('addPerson union: ' + unionError.message);
        unionId = newUnionId;
      }

      // Добавляем edges: отец → union, мать → union, union → ребёнок
      const { error: edgesError } = await supabase.from('edges').insert([
        { source: String(fatherId), target: unionId },
        { source: String(motherId), target: unionId },
        { source: unionId, target: String(newPerson.id) },
      ]);
      if (edgesError) throw new Error('addPerson edges: ' + edgesError.message);
    } else if (fatherId) {
      // Только отец — ищем любой его union или создаём с p2=null
      const { data: existingUnions } = await supabase
        .from('unions')
        .select('*')
        .or(`p1.eq.${fatherId},p2.eq.${fatherId}`);

      let unionId: string;
      if (existingUnions && existingUnions.length > 0) {
        unionId = existingUnions[0].id;
      } else {
        const newUnionId = 'u' + Date.now();
        const { error: unionError } = await supabase.from('unions').insert([
          {
            id: newUnionId,
            p1: fatherId,
            p2: null,
            type: 'marriage',
            label: 'Незаконнорождённый',
          },
        ]);
        if (unionError) throw new Error('addPerson union: ' + unionError.message);
        unionId = newUnionId;
      }

      const { error: edgesError } = await supabase.from('edges').insert([
        { source: String(fatherId), target: unionId },
        { source: unionId, target: String(newPerson.id) },
      ]);
      if (edgesError) throw new Error('addPerson edges: ' + edgesError.message);
    } else if (motherId) {
      // Только мать — аналогично
      const { data: existingUnions } = await supabase
        .from('unions')
        .select('*')
        .or(`p1.eq.${motherId},p2.eq.${motherId}`);

      let unionId: string;
      if (existingUnions && existingUnions.length > 0) {
        unionId = existingUnions[0].id;
      } else {
        const newUnionId = 'u' + Date.now();
        const { error: unionError } = await supabase.from('unions').insert([
          {
            id: newUnionId,
            p1: motherId,
            p2: null,
            type: 'marriage',
            label: 'Незаконнорождённый',
          },
        ]);
        if (unionError) throw new Error('addPerson union: ' + unionError.message);
        unionId = newUnionId;
      }

      const { error: edgesError } = await supabase.from('edges').insert([
        { source: String(motherId), target: unionId },
        { source: unionId, target: String(newPerson.id) },
      ]);
      if (edgesError) throw new Error('addPerson edges: ' + edgesError.message);
    }
  }

  // === ЛОГИКА ДЛЯ 'spouse' ===
  if (person.relation === 'spouse' && person.fatherId && person.unionLabel) {
    const newUnionId = 'u' + Date.now();
    const { error: unionError } = await supabase.from('unions').insert([
      {
        id: newUnionId,
        p1: person.fatherId,
        p2: newPerson.id,
        type: 'marriage',
        label: person.unionLabel,
      },
    ]);
    if (unionError) throw new Error('addPerson union: ' + unionError.message);

    const { error: edgesError } = await supabase.from('edges').insert([
      { source: String(person.fatherId), target: newUnionId },
      { source: String(newPerson.id), target: newUnionId },
    ]);
    if (edgesError) throw new Error('addPerson edges: ' + edgesError.message);
  }

  return newPerson;
}

/**
 * Удаляет персону и все связанные unions/edges.
 */
export async function deletePerson(id: number): Promise<void> {
  if (!supabase) throw new Error('Supabase not initialized');

  // Находим все unions где эта персона участвует
  const { data: unions } = await supabase
    .from('unions')
    .select('id')
    .or(`p1.eq.${id},p2.eq.${id}`);

  const unionIds = unions?.map((u) => u.id) || [];

  // Удаляем edges связанные с персоной и её unions
  if (unionIds.length > 0) {
    const unionIdList = unionIds.map((id) => `'${id}'`).join(',');
    await supabase
      .from('edges')
      .delete()
      .or(`source.eq.${id},target.eq.${id},source.in.(${unionIdList}),target.in.(${unionIdList})`);
    await supabase.from('unions').delete().in('id', unionIds);
  } else {
    await supabase.from('edges').delete().or(`source.eq.${id},target.eq.${id}`);
  }

  const { error } = await supabase.from('persons').delete().eq('id', id);
  if (error) throw new Error('deletePerson: ' + error.message);
}

export async function updatePersonPosition(
  id: number,
  x: number,
  y: number
): Promise<void> {
  if (!supabase) throw new Error('Supabase not initialized');

  const { error } = await supabase
    .from('persons')
    .update({ x, y })
    .eq('id', id);

  if (error) throw new Error('updatePersonPosition: ' + error.message);
}