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

// === BFS: поиск кратчайшего пути между двумя персонами ===
export function findPath(
    treeData: TreeData,
    fromId: number,
    toId: number
): number[] | null {
    if (fromId === toId) return [fromId];

    // Строим граф: ID персоны → список связанных ID персон
    const graph: Record<number, number[]> = {};
    treeData.nodes.forEach(node => {
        graph[node.id] = [];
    });

    // Для каждого union'а находим все связанные персоны и связываем их
    treeData.unions.forEach(union => {
        // Находим все персоны, связанные с этим union'ом через edges
        const connectedPersons: number[] = [];
        
        treeData.edges.forEach(edge => {
            // Если edge связан с этим union'ом
            if (edge.source === union.id || edge.target === union.id) {
                const personId = edge.source === union.id 
                    ? (typeof edge.target === 'number' ? edge.target : null)
                    : (typeof edge.source === 'number' ? edge.source : null);
                
                if (personId !== null) {
                    connectedPersons.push(personId);
                }
            }
        });

        // Связываем все персоны в этом union'е друг с другом
        for (let i = 0; i < connectedPersons.length; i++) {
            for (let j = i + 1; j < connectedPersons.length; j++) {
                const p1 = connectedPersons[i];
                const p2 = connectedPersons[j];
                
                if (graph[p1] && graph[p2]) {
                    graph[p1].push(p2);
                    graph[p2].push(p1);
                }
            }
        }
    });

    // BFS
    const queue: number[] = [fromId];
    const visited = new Set<number>([fromId]);
    const parent = new Map<number, number>();

    while (queue.length > 0) {
        const current = queue.shift()!;
        
        if (current === toId) {
            // Восстанавливаем путь
            const path: number[] = [];
            let node = toId;
            while (node !== fromId) {
                path.unshift(node);
                node = parent.get(node)!;
            }
            path.unshift(fromId);
            return path;
        }

        for (const neighbor of graph[current]) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                parent.set(neighbor, current);
                queue.push(neighbor);
            }
        }
    }

    return null; // Путь не найден
}