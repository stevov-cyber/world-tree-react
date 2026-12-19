// src/components/FamilyTree.tsx

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import KingCard from './KingCard';
import UnionBlock from './UnionBlock';
import BioModal from './BioModal';
import AddPersonModal from './AddPersonModal';
import SearchBar from './SearchBar';
import Minimap from './Minimap';
import GenerationLegend from './GenerationLegend';
import { defaultData } from '../data';
import { TreeData, Person, Union, AddPersonForm, Position, ContainerSize } from '../types';
import { getGeneration } from '../utils/generations';
import { filterNodes, findPath, getTimeRange, filterByYearRange, intersectSets } from '../utils/treeLogic';
import { TimelineAxis } from './TimelineAxis';
import { toPng } from 'html-to-image';

import { loadTree, addPerson, deletePerson, updatePersonPosition } from '../lib/db';

const PERSON_W = 220;
const PERSON_H = 150;
const UNION_W = 160;
const UNION_H = 40;
const CANVAS_WIDTH = 4000;
const CANVAS_HEIGHT = 3000;

// === КОНСТАНТЫ АНИМАЦИИ ===
const CARD_STAGGER = 50;
const UNION_BASE_DELAY = 500;
const UNION_STAGGER = 50;
const LINE_BASE_DELAY = 800;
const LINE_STAGGER = 30;

interface UnionWithPosition extends Union {
    x: number;
    y: number;
}

function FamilyTree() {
    // === STATE ===
    const [treeData, setTreeData] = useState<TreeData>(defaultData);

    const [zoom, setZoom] = useState<number>(1);
    const [pan, setPan] = useState<Position>({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState<boolean>(false);
    const panStart = useRef<Position>({ x: 0, y: 0 });
    const panInitial = useRef<Position>({ x: 0, y: 0 });

    const [unionOffsets, setUnionOffsets] = useState<Record<string, { x: number; y: number }>>({});
    const [activeUnionDrag, setActiveUnionDrag] = useState<string | null>(null);
    const unionDragRef = useRef({ startX: 0, startY: 0, baseX: 0, baseY: 0 });

    const [selectedNode, setSelectedNode] = useState<Person | null>(null);
    const [isBioModalOpen, setIsBioModalOpen] = useState<boolean>(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

    const [isPathModalOpen, setIsPathModalOpen] = useState<boolean>(false);
    const [pathFromId, setPathFromId] = useState<number | ''>('');
    const [pathToId, setPathToId] = useState<number | ''>('');
    const [highlightedPath, setHighlightedPath] = useState<Set<number>>(new Set());

    const [searchTerm, setSearchTerm] = useState<string>('');
    const [epochFilter, setEpochFilter] = useState<string>('');
    const [generationFilter, setGenerationFilter] = useState<number | null>(null);
    const [selectedTimeRange, setSelectedTimeRange] = useState<[number, number] | null>(null);

        const [isLoading, setIsLoading] = useState<boolean>(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    const [containerSize, setContainerSize] = useState<ContainerSize>({ width: 800, height: 600 });
    const containerRef = useRef<HTMLDivElement>(null);

    // === КЛЮЧ ДЛЯ ПЕРЕЗАПУСКА АНИМАЦИИ ===
    const [animationKey, setAnimationKey] = useState<number>(0);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const observer = new ResizeObserver(entries => {
            const { width, height } = entries[0].contentRect;
            setContainerSize({ width, height });
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    // ✅ ИСПРАВЛЕНИЕ: Нативный обработчик wheel с passive: false
    const handleWheel = useCallback((e: WheelEvent) => {
        e.preventDefault(); // Теперь работает!
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        const newZoom = Math.max(0.3, Math.min(3, zoom + delta));
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const zoomRatio = newZoom / zoom;
        setPan({
            x: mouseX - (mouseX - pan.x) * zoomRatio,
            y: mouseY - (mouseY - pan.y) * zoomRatio,
        });
        setZoom(newZoom);
    }, [zoom, pan]);

    // Регистрируем нативный обработчик wheel
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        el.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
            el.removeEventListener('wheel', handleWheel);
        };
    }, [handleWheel]);

            // === ЗАГРУЗКА ДРЕВА ИЗ SUPABASE ===
    useEffect(() => {
        loadTree()
            .then((data) => {
                if (data) {
                    setTreeData(data);
                }
                setIsLoading(false);
            })
            .catch((err) => {
                console.error('Supabase loadTree failed:', err);
                setLoadError(err.message);
                setIsLoading(false);
            });
    }, []);

    // === HANDLERS: карточки ===
    const handleCardClick = useCallback((node: Person) => {
        setSelectedNode(node);
        setIsBioModalOpen(true);
    }, []);

    const handleCardDrag = useCallback((nodeId: number, newX: number, newY: number) => {
        setTreeData(prev => ({
            ...prev,
            nodes: prev.nodes.map(n =>
                n.id === nodeId ? { ...n, x: newX, y: newY } : n
            ),
        }));

        // Debounce: отправляем в БД только когда мышь остановилась
        clearTimeout((window as any).__dragTimeout);
        (window as any).__dragTimeout = setTimeout(() => {
            updatePersonPosition(nodeId, newX, newY).catch((err: Error) => {
                console.error('Failed to update position:', err);
            });
        }, 300);
    }, []);

    const handleUnionMouseDown = (e: React.MouseEvent, union: UnionWithPosition) => {
        if (e.button !== 0) return;
        const off = unionOffsets[union.id] || { x: 0, y: 0 };
        unionDragRef.current = {
            startX: e.clientX, startY: e.clientY,
            baseX: off.x, baseY: off.y,
        };
        setActiveUnionDrag(union.id);
        e.stopPropagation();
    };

    const handleUnionMouseMove = (e: React.MouseEvent, union: UnionWithPosition) => {
        if (activeUnionDrag !== union.id) return;
        const dx = e.clientX - unionDragRef.current.startX;
        const dy = e.clientY - unionDragRef.current.startY;
        setUnionOffsets(prev => ({
            ...prev,
            [union.id]: { x: unionDragRef.current.baseX + dx, y: unionDragRef.current.baseY + dy },
        }));
    };

    const handleUnionMouseUp = () => setActiveUnionDrag(null);

    const handleDeleteNode = useCallback((nodeId: number) => {
        deletePerson(nodeId)
            .then(() => {
                setTreeData(prev => ({
                    ...prev,
                    nodes: prev.nodes.filter(n => n.id !== nodeId),
                    unions: prev.unions.filter(u => u.p1 !== nodeId && u.p2 !== nodeId),
                    edges: prev.edges.filter(e => e.source !== nodeId && e.target !== nodeId),
                }));
                setIsBioModalOpen(false);
            })
            .catch((err: Error) => {
                console.error('Failed to delete person:', err);
                alert('Не удалось удалить персону');
            });
    }, []);

    // === HANDLERS: добавление персоны ===
        const handleAddPerson = useCallback((data: AddPersonForm) => {
            addPerson({
                name: data.name,
                role: data.role,
                dates: data.dates,
                bio: data.bio,
                x: Math.floor(100 + Math.random() * 500),
                y: Math.floor(100 + Math.random() * 300),
                relation: data.relation,
                fatherId: data.fatherId,
                motherId: data.motherId,
                unionLabel: data.unionLabel,
            })
                .then(async () => {
                    const fresh = await loadTree();
                    if (fresh) setTreeData(fresh);
                    setIsAddModalOpen(false);
                })
                .catch((err: Error) => {
                    console.error('Failed to add person:', err);
                    alert('Не удалось добавить персону: ' + err.message);
                });
        }, []);

    const handleFindPath = () => {
        if (pathFromId === '' || pathToId === '') {
            alert('Выбери обе персоны');
            return;
        }
        if (pathFromId === pathToId) {
            alert('Выбери разные персоны');
            return;
        }

        const path = findPath(treeData, pathFromId, pathToId);
        if (path) {
            setHighlightedPath(new Set(path));
            setIsPathModalOpen(false);
        } else {
            alert('Путь не найден');
        }
    };

    const handleClearPath = () => {
        setHighlightedPath(new Set());
        setPathFromId('');
        setPathToId('');
    };

    // === HANDLERS: pan & zoom ===
    const handleContainerMouseDown = (e: React.MouseEvent) => {
        if (e.target instanceof HTMLElement && e.target.closest('.king-card')) return;
        if (e.target instanceof HTMLElement && e.target.closest('.generation-legend')) return; // ← НОВОЕ: клики по легенде не должны двигать холст
        if (e.button === 2 || (e.button === 0 && e.shiftKey)) {
            setIsPanning(true);
            panStart.current = { x: e.clientX, y: e.clientY };
            panInitial.current = { ...pan };
            e.preventDefault();
        }
    };

    const handleContainerMouseMove = (e: React.MouseEvent) => {
        if (!isPanning) return;
        setPan({
            x: panInitial.current.x + (e.clientX - panStart.current.x),
            y: panInitial.current.y + (e.clientY - panStart.current.y),
        });
    };

    const handleContainerMouseUp = () => {
        if (isPanning) setIsPanning(false);
    };

    const handleZoomIn = () => setZoom(z => Math.min(3, z + 0.2));
    const handleZoomOut = () => setZoom(z => Math.max(0.3, z - 0.2));
    const handleZoomReset = () => { setZoom(1); setPan({ x: 0, y: 0 }); };
    const handleNavigate = (newPan: Position) => setPan(newPan);

    const handleExportPNG = async () => {
        const canvasWrapper = document.querySelector('.canvas-wrapper') as HTMLElement | null;
        if (!canvasWrapper) return;

        const btn = document.querySelector('button[title="Скачать древо как PNG"]') as HTMLButtonElement | null;
        if (!btn) return;

        const originalText = btn.textContent;
        btn.textContent = '⏳ Генерация...';
        btn.disabled = true;

        const originalTransform = canvasWrapper.style.transform;

        try {
            canvasWrapper.style.transform = 'none';
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

            const fullDataUrl = await toPng(canvasWrapper, {
                backgroundColor: '#050608',
                pixelRatio: 1,
                cacheBust: true,
            });

            canvasWrapper.style.transform = originalTransform;

            const PADDING = 60;
            const xsMin = [...treeData.nodes.map(n => n.x), ...unionsWithPositions.map(u => u.x)];
            const ysMin = [...treeData.nodes.map(n => n.y), ...unionsWithPositions.map(u => u.y)];
            const xsMax = [...treeData.nodes.map(n => n.x + PERSON_W), ...unionsWithPositions.map(u => u.x + UNION_W)];
            const ysMax = [...treeData.nodes.map(n => n.y + PERSON_H), ...unionsWithPositions.map(u => u.y + UNION_H)];

            const minX = Math.max(0, Math.min(...xsMin) - PADDING);
            const minY = Math.max(0, Math.min(...ysMin) - PADDING);
            const maxX = Math.min(CANVAS_WIDTH, Math.max(...xsMax) + PADDING);
            const maxY = Math.min(CANVAS_HEIGHT, Math.max(...ysMax) + PADDING);
            const cropW = maxX - minX;
            const cropH = maxY - minY;

            const img = new Image();
            img.src = fullDataUrl;
            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
            });

            const cropCanvas = document.createElement('canvas');
            cropCanvas.width = cropW;
            cropCanvas.height = cropH;
            const ctx = cropCanvas.getContext('2d');
            if (!ctx) throw new Error('Нет 2d контекста');
            ctx.fillStyle = '#050608';
            ctx.fillRect(0, 0, cropW, cropH);
            ctx.drawImage(img, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

            const link = document.createElement('a');
            link.download = `world-tree-${Date.now()}.png`;
            link.href = cropCanvas.toDataURL('image/png');
            link.click();
        } catch (error) {
            console.error('Ошибка экспорта:', error);
            alert('Не удалось экспортировать. Попробуй ещё раз.');
            canvasWrapper.style.transform = originalTransform;
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    };

    // === ФИЛЬТРАЦИЯ: поиск + эпоха + ГОД (таймлайн) ===
    const filteredNodeIds = useMemo(() => {
        const base = filterNodes(treeData.nodes, searchTerm, epochFilter);
        if (!selectedTimeRange) return base;
        const byYear = filterByYearRange(treeData.nodes, selectedTimeRange);
        return intersectSets(base, byYear);
    }, [treeData.nodes, searchTerm, epochFilter, selectedTimeRange]);

    // === ВЫЧИСЛЕНИЕ ВРЕМЕННОГО ДИАПАЗОНА ДЛЯ ТАЙМЛАЙНА ===
    const timeRange = useMemo(() => getTimeRange(treeData.nodes), [treeData.nodes]);

    // === Список всех поколений для легенды ===
    const allGenerations = useMemo(() => {
        const gens = new Set<number>();
        treeData.nodes.forEach(node => gens.add(getGeneration(node)));
        return Array.from(gens).sort((a, b) => a - b);
    }, [treeData.nodes]);

    // === Позиции союзов ===
    const unionsWithPositions: UnionWithPosition[] = useMemo(() => {
        return treeData.unions.map(union => {
            const p1 = treeData.nodes.find(n => n.id === union.p1);
            const p2 = treeData.nodes.find(n => n.id === union.p2);
            if (!p1 || !p2) return { ...union, x: 0, y: 0 };
            const off = unionOffsets[union.id] || { x: 0, y: 0 };
            return {
                ...union,
                x: (p1.x + p2.x) / 2 + (PERSON_W / 2) - (UNION_W / 2) + off.x,
                y: Math.max(p1.y, p2.y) + PERSON_H + 30 + off.y,
            };
        });
    }, [treeData.unions, treeData.nodes, unionOffsets]);

    // === ЦВЕТ И ПОРЯДОК ДЛЯ КАЖДОГО СОЮЗА ===
    const unionMeta = useMemo(() => {
        const palette = [
            '#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c',
            '#e67e22', '#d4af37', '#c0392b', '#2980b9', '#27ae60', '#8e44ad',
        ];
        const map: Record<string, { index: number; color: string }> = {};
        treeData.unions.forEach((u, i) => {
            map[String(u.id)] = { index: i, color: palette[i % palette.length] };
        });
        return map;
    }, [treeData.unions]);

    // === КАЖДОМУ РЕБЁНКУ — ЦВЕТ ЕГО СОЮЗА ===
    const childUnionColor = useMemo(() => {
        const map: Record<string, string> = {};
        treeData.edges.forEach(edge => {
            const sourceIsUnion = typeof edge.source === 'string' && edge.source.startsWith('u');
            if (sourceIsUnion) {
                const color = unionMeta[String(edge.source)]?.color;
                if (color) {
                    map[String(edge.target)] = color;
                }
            }
        });
        return map;
    }, [treeData.edges, unionMeta]);

    // === RENDER ===
    return (
        <div className="tree-page">
            {isLoading && (
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 200, color: '#d4af37', fontSize: '18px', textAlign: 'center' }}>
                    <div>⏳ Загрузка древа из базы…</div>
                    <div style={{ fontSize: '14px', marginTop: '10px', opacity: 0.7 }}>Пожалуйста, подождите</div>
                </div>
            )}
            {loadError && (
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 200, color: '#cd5c5c', fontSize: '16px', textAlign: 'center', background: 'rgba(0,0,0,0.8)', padding: '20px', borderRadius: '8px' }}>
                    <div>⚠️ База недоступна</div>
                    <div style={{ fontSize: '14px', marginTop: '10px', opacity: 0.8 }}>{loadError}</div>
                    <div style={{ fontSize: '12px', marginTop: '15px', opacity: 0.6 }}>Проверьте подключение к интернету</div>
                </div>
            )}
            <div className="control-panel">
                <SearchBar
                    nodes={treeData.nodes}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    epochFilter={epochFilter}
                    onEpochChange={setEpochFilter}
                />
                <div className="zoom-controls">
                    <button className="zoom-btn" onClick={handleZoomOut}>−</button>
                    <span className="zoom-level">{Math.round(zoom * 100)}%</span>
                    <button className="zoom-btn" onClick={handleZoomIn}>+</button>
                    <button className="zoom-btn" onClick={handleZoomReset} title="Сброс">⟲</button>
                </div>
                <button
                    className="action-btn"
                    onClick={() => setAnimationKey(k => k + 1)}
                    title="Перезапустить анимацию появления"
                >
                    🎬 Анимация
                </button>
                <button
                    className="action-btn"
                    onClick={() => setIsPathModalOpen(true)}
                    title="Найти путь между персонами"
                >
                    🔍 Найти путь
                </button>
                {highlightedPath.size > 0 && (
                    <button
                        className="action-btn"
                        onClick={handleClearPath}
                        title="Сбросить подсветку пути"
                    >
                        ✕ Сбросить путь
                    </button>
                )}
                <button
                    className="action-btn"
                    onClick={handleExportPNG}
                    title="Скачать древо как PNG"
                >
                    📸 Экспорт PNG
                </button>
            </div>

            {/* === ШКАЛА ВРЕМЕНИ (интерактивная) === */}
            {timeRange && (
                <div className="timeline-wrapper" style={{ padding: '0 20px', marginBottom: '10px' }}>
                    <TimelineAxis
                        minYear={timeRange.min}
                        maxYear={timeRange.max}
                        nodes={treeData.nodes}
                        selectedRange={selectedTimeRange}
                        onRangeChange={setSelectedTimeRange}
                    />
                </div>
            )}

            <div
                className="canvas-container"
                ref={containerRef}
                onMouseDown={handleContainerMouseDown}
                onMouseMove={handleContainerMouseMove}
                onMouseUp={handleContainerMouseUp}
                onMouseLeave={handleContainerMouseUp}
                onContextMenu={(e) => e.preventDefault()}
            >
                <div
                    className={`canvas-wrapper ${highlightedPath.size > 0 ? 'has-path' : ''}`}
                    style={{
                        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    }}
                >
                    <svg
                        key={`lines-${animationKey}`}
                        className="connections-layer"
                        width={CANVAS_WIDTH}
                        height={CANVAS_HEIGHT}
                        style={{ overflow: 'visible' }}
                    >
                        {treeData.edges.map((edge, idx) => {
                            const s = treeData.nodes.find(n => n.id === edge.source)
                                || unionsWithPositions.find(u => u.id === edge.source);
                            const t = treeData.nodes.find(n => n.id === edge.target)
                                || unionsWithPositions.find(u => u.id === edge.target);
                            if (!s || !t) return null;

                            const isPathEdge = highlightedPath.size > 0 &&
                                ((typeof edge.source === 'number' && highlightedPath.has(edge.source) &&
                                    typeof edge.target === 'number' && highlightedPath.has(edge.target)) ||
                                    (typeof edge.source === 'string' && typeof edge.target === 'number' && highlightedPath.has(edge.target)) ||
                                    (typeof edge.target === 'string' && typeof edge.source === 'number' && highlightedPath.has(edge.source)));

                            const sU = 'p1' in s;
                            const tU = 'p1' in t;
                            const sW = sU ? UNION_W : PERSON_W, sH = sU ? UNION_H : PERSON_H;
                            const tW = tU ? UNION_W : PERSON_W;
                            const x1 = s.x + sW / 2, y1 = s.y + sH;
                            const x2 = t.x + tW / 2, y2 = t.y;

                            const sMeta = sU ? unionMeta[String(edge.source)] : null;
                            const tMeta = tU ? unionMeta[String(edge.target)] : null;
                            const colorMeta = sMeta || tMeta;
                            const strokeColor = colorMeta ? colorMeta.color : '#d4af37';

                            const busOffset = sMeta ? 40 + sMeta.index * 18 : (y2 - y1) / 2;
                            let midY = y1 + busOffset;
                            midY = Math.min(midY, y2 - 15);

                            const lineDelay = LINE_BASE_DELAY + idx * LINE_STAGGER;

                            return (
                                <path
                                    key={`line-${animationKey}-${idx}`}
                                    d={`M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`}
                                    className={`connection-line animate-line ${isPathEdge ? 'path-highlighted' : ''}`}
                                    stroke={isPathEdge ? '#ffd700' : strokeColor}
                                    strokeWidth={isPathEdge ? 4 : 2}
                                    style={{ animationDelay: `${lineDelay}ms` }}
                                />
                            );
                        })}
                    </svg>

                    <div className="nodes-layer">
                        {treeData.nodes.map((node, index) => {
                            const isVisible = filteredNodeIds.has(node.id);
                            const nodeGeneration = getGeneration(node);
                            const isGenFiltered = generationFilter !== null && nodeGeneration !== generationFilter;
                            const isFiltered = !isVisible || isGenFiltered;
                            const animationDelay = index * CARD_STAGGER;

                            return (
                                <div
                                    key={`card-${animationKey}-${node.id}`}
                                    style={{ position: 'absolute', left: 0, top: 0 }}
                                >
                                    <KingCard
                                        node={node}
                                        onCardClick={handleCardClick}
                                        onCardDrag={handleCardDrag}
                                        isFiltered={isFiltered}
                                        animationDelay={animationDelay}
                                        unionColor={childUnionColor[String(node.id)]}
                                        isHighlighted={highlightedPath.has(node.id)}
                                    />
                                </div>
                            );
                        })}

                        {unionsWithPositions.map((union, index) => {
                            const p1Visible = filteredNodeIds.has(union.p1);
                            const p2Visible = filteredNodeIds.has(union.p2);

                            const p1Node = treeData.nodes.find(n => n.id === union.p1);
                            const p2Node = treeData.nodes.find(n => n.id === union.p2);
                            if (!p1Node || !p2Node) return null;

                            const p1Gen = getGeneration(p1Node);
                            const p2Gen = getGeneration(p2Node);
                            const isUnionGenFiltered = generationFilter !== null &&
                                p1Gen !== generationFilter && p2Gen !== generationFilter;

                            const animationDelay = UNION_BASE_DELAY + index * UNION_STAGGER;

                            return (
                                <div
                                    key={`union-${animationKey}-${union.id}`}
                                    className={`union-wrapper ${(!p1Visible || !p2Visible || isUnionGenFiltered) ? 'dimmed' : ''}`}
                                    style={{
                                        position: 'absolute',
                                        left: `${union.x}px`,
                                        top: `${union.y}px`,
                                        zIndex: activeUnionDrag === union.id ? 10 : 3,
                                    }}
                                    onMouseDown={(e) => handleUnionMouseDown(e, union)}
                                    onMouseMove={(e) => handleUnionMouseMove(e, union)}
                                    onMouseUp={handleUnionMouseUp}
                                    onMouseLeave={handleUnionMouseUp}
                                >
                                    <UnionBlock
                                        union={union}
                                        animationDelay={animationDelay}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* === ЛЕГЕНДА ВНУТРИ ОБЛАСТИ ДРЕВА (перенесена сюда) === */}
                <div className="animate-legend" key={`legend-${animationKey}`}>
                    <GenerationLegend
                        generations={allGenerations}
                        activeFilter={generationFilter}
                        onFilterChange={setGenerationFilter}
                    />
                </div>
            </div>

            <Minimap
                nodes={treeData.nodes}
                edges={treeData.edges}
                pan={pan}
                zoom={zoom}
                containerSize={containerSize}
                onNavigate={handleNavigate}
            />

            <button
                className="fab-button"
                onClick={() => setIsAddModalOpen(true)}
                title="Добавить персону"
            >
                +
            </button>

            {isBioModalOpen && selectedNode && (
                <BioModal
                    node={selectedNode}
                    onClose={() => setIsBioModalOpen(false)}
                    onDelete={handleDeleteNode}
                />
            )}
            {isAddModalOpen && (
                <AddPersonModal
                    nodes={treeData.nodes}
                    onClose={() => setIsAddModalOpen(false)}
                    onAdd={handleAddPerson}
                />
            )}
            {isPathModalOpen && (
                <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setIsPathModalOpen(false)}>
                    <div className="modal">
                        <h3 className="modal-title">Найти путь между персонами</h3>
                        <div className="modal-field">
                            <label>От кого</label>
                            <select value={pathFromId} onChange={(e) => setPathFromId(e.target.value ? Number(e.target.value) : '')}>
                                <option value="">— Выбери персону —</option>
                                {treeData.nodes.map(n => (
                                    <option key={n.id} value={n.id}>{n.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="modal-field">
                            <label>К кому</label>
                            <select value={pathToId} onChange={(e) => setPathToId(e.target.value ? Number(e.target.value) : '')}>
                                <option value="">— Выбери персону —</option>
                                {treeData.nodes.map(n => (
                                    <option key={n.id} value={n.id}>{n.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="modal-buttons">
                            <button className="btn btn-secondary" onClick={() => setIsPathModalOpen(false)}>
                                Отмена
                            </button>
                            <button className="btn btn-primary" onClick={handleFindPath}>
                                Найти
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default FamilyTree;