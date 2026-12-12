// src/utils/treeLogic.ts

import { TreeData, Person, AddPersonForm, Union } from '../types';

// === Фильтрация по поиску и эпохе ===
export function filterNodes(
    nodes: Person[],
    searchTerm: string,
    epochFilter: string
): Set<number> {
    const ids = new Set<number>();
    nodes.forEach(node => {
        const matchSearch = !searchTerm || 
            node.name.toLowerCase().includes(searchTerm.toLowerCase());
        let matchEpoch = true;
        if (epochFilter) {
            const match = node.dates?.match(/(\d{3,4})/);
            const century = match ? Math.ceil(parseInt(match[1]) / 100) : null;
            matchEpoch = century === parseInt(epochFilter);
        }
        if (matchSearch && matchEpoch) ids.add(node.id);
    });
    return ids;
}

// === Удаление персоны и связанных union'ов ===
export function deleteNodeFromTree(treeData: TreeData, nodeId: number): TreeData {
    const unionsToRemove = treeData.unions.filter(
        u => u.p1 === nodeId || u.p2 === nodeId
    );
    const unionIds: string[] = unionsToRemove.map(u => String(u.id));
    return {
        nodes: treeData.nodes.filter(n => n.id !== nodeId),
        unions: treeData.unions.filter(u => !unionIds.includes(String(u.id))),
        edges: treeData.edges.filter(e =>
            e.source !== nodeId && e.target !== nodeId &&
            !unionIds.includes(String(e.source)) && 
            !unionIds.includes(String(e.target))
        ),
    };
}

// === Добавление персоны ===
export function addPersonToTree(
    treeData: TreeData,
    data: AddPersonForm
): TreeData {
    const newId = Math.max(...treeData.nodes.map(n => n.id), 0) + 1;
    let x = 100 + Math.random() * 500;
    let y = 100 + Math.random() * 300;
    if (data.parentId) {
        const parent = treeData.nodes.find(n => n.id === data.parentId);
        if (parent) {
            x = parent.x + 250;
            y = parent.y + 350;
        }
    }

    const newNode: Person = {
        id: newId,
        name: data.name,
        role: data.role,
        dates: data.dates,
        bio: data.bio,
        x, y,
    };

    const newNodes = [...treeData.nodes, newNode];
    const newUnions: Union[] = [...treeData.unions];
    const newEdges = [...treeData.edges];

    if (data.relation === 'child' && data.parentId) {
        let union = newUnions.find(
            u => u.p1 === data.parentId || u.p2 === data.parentId
        );
        if (!union) {
            const unionId = 'u' + Date.now();
            const newUnion: Union = {
                id: unionId,
                p1: data.parentId,
                p2: newId,
                type: 'marriage',
                label: 'Родительский союз',
            };
            newUnions.push(newUnion);
            newEdges.push({ source: data.parentId, target: unionId });
            newEdges.push({ source: newId, target: unionId });
            union = newUnion;
        }
        newEdges.push({ source: union.id, target: newId });
    } else if (
        data.relation === 'spouse' && 
        data.parentId && 
        data.unionLabel
    ) {
        const unionId = 'u' + Date.now();
        const newUnion: Union = {
            id: unionId,
            p1: data.parentId,
            p2: newId,
            type: 'marriage',
            label: data.unionLabel,
        };
        newUnions.push(newUnion);
        newEdges.push({ source: data.parentId, target: unionId });
        newEdges.push({ source: newId, target: unionId });
    }

    return { nodes: newNodes, unions: newUnions, edges: newEdges };
}