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