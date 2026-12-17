// src/lib/db.ts
import { supabase } from './supabase';
import { TreeData, Person, Union } from '../types';

// Тип элемента edges выводим из TreeData — не зависим от имени типа в types.ts
type Edge = TreeData['edges'][number];

// Строка таблицы persons → Person.
// Несоответствие имён (status в БД = role в React) живёт ТОЛЬКО здесь.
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

// 'u101' → строка, '101' → число. Иначе граф связей сломается.
function parseRef(v: string): number | string {
  return v.startsWith('u') ? v : Number(v);
}
function rowToEdge(row: any): Edge {
  return { source: parseRef(row.source), target: parseRef(row.target) };
}

/**
 * Читает всё дерево из Supabase тремя параллельными запросами.
 * Бросает исключение при любой ошибке — чтобы UI показал понятный экран,
 * а не молча отрисовал пустоту.
 */
export async function loadTree(): Promise<TreeData> {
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