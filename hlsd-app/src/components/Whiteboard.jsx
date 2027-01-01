import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { api } from '../api';
import { describeBoard } from '../describeBoard';
import { useTheme } from '../theme/themeContext';
import AppHeader from './AppHeader';
import AskAiPanel from './AskAiPanel';
import Sidebar from './Sidebar';
import Toolbar from './Toolbar';
import ShapeNode from './nodes/ShapeNode';
import TextNode from './nodes/TextNode';

const nodeTypes = { shape: ShapeNode, text: TextNode };

function buildNode(item, position) {
  const id = nextId();
  if (item.nodeType === 'text') {
    return {
      id,
      type: 'text',
      position,
      width: 220,
      height: 140,
      dragHandle: '.textnode-drag-handle',
      data: { text: '' },
    };
  }
  return {
    id,
    type: 'shape',
    position,
    data: { label: item.label, shape: item.shape },
  };
}
const SAVE_DEBOUNCE_MS = 800;
const RETRY_MS = 5000;

let idCounter = 0;
function resetIdCounter(nodes) {
  idCounter = nodes
    .map((n) => Number(String(n.id).replace(/^n_/, '')))
    .filter((n) => Number.isFinite(n))
    .reduce((a, b) => Math.max(a, b), 0);
}
const nextId = () => `n_${++idCounter}`;

function withoutKeys(obj, keys) {
  const copy = { ...obj };
  keys.forEach((k) => delete copy[k]);
  return copy;
}

// Transient UI state (selection/dragging) is not persisted.
function toSaveData({ nodes, edges, viewport }) {
  return {
    nodes: nodes.map((n) => withoutKeys(n, ['selected', 'dragging'])),
    edges: edges.map((e) => withoutKeys(e, ['selected'])),
    viewport,
  };
}

let edgeIdCounter = 0;
const nextEdgeId = () => `e_${++edgeIdCounter}_${Date.now()}`;

const arrowMarker = { type: MarkerType.ArrowClosed, width: 18, height: 18 };
function buildMarkers(mode) {
  if (mode === 'left')  return { markerStart: arrowMarker, markerEnd: undefined };
  if (mode === 'both')  return { markerStart: arrowMarker, markerEnd: arrowMarker };
  return { markerStart: undefined, markerEnd: arrowMarker };
}

function Canvas({ design }) {
  const initial = design.data;
  const wrapperRef = useRef(null);
  const clipboardRef = useRef(null);
  const versionRef = useRef(design.version);
  const lastSavedRef = useRef(JSON.stringify(toSaveData({ viewport: undefined, ...initial })));
  const savingRef = useRef(false);
  const conflictRef = useRef(false);
  const retryTimerRef = useRef(null);
  const [saveStatus, setSaveStatus] = useState('saved');
  const [nodes, setNodes, onNodesChange] = useNodesState(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges);
  const [arrowMode, setArrowMode] = useState('right');
  const [toolMode, setToolMode] = useState('pan');
  const [aiOpen, setAiOpen] = useState(false);
  const { screenToFlowPosition, toObject } = useReactFlow();
  const { theme, colors } = useTheme();

  useEffect(() => {
    const isEditable = (el) => {
      if (!el) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable;
    };

    const onKeyDown = (e) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (isEditable(document.activeElement)) return;
      if (window.getSelection()?.toString()) return;

      const key = e.key.toLowerCase();

      if (key === 'c') {
        const selectedNodes = nodes.filter((n) => n.selected);
        if (!selectedNodes.length) return;
        const nodeIds = new Set(selectedNodes.map((n) => n.id));
        const edgesToCopy = edges.filter(
          (edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target)
        );
        clipboardRef.current = {
          nodes: JSON.parse(JSON.stringify(selectedNodes)),
          edges: JSON.parse(JSON.stringify(edgesToCopy)),
        };
        e.preventDefault();
      } else if (key === 'v') {
        const clip = clipboardRef.current;
        if (!clip?.nodes?.length) return;
        e.preventDefault();

        const idMap = new Map();
        const OFFSET = 40;

        const newNodes = clip.nodes.map((n) => {
          const newId = nextId();
          idMap.set(n.id, newId);
          return {
            ...withoutKeys(n, ['measured']),
            id: newId,
            selected: true,
            position: {
              x: (n.position?.x ?? 0) + OFFSET,
              y: (n.position?.y ?? 0) + OFFSET,
            },
          };
        });

        const newEdges = clip.edges.map((edge) => ({
          ...edge,
          id: nextEdgeId(),
          source: idMap.get(edge.source),
          target: idMap.get(edge.target),
          selected: true,
        }));

        setNodes((nds) =>
          nds.map((n) => ({ ...n, selected: false })).concat(newNodes)
        );
        setEdges((eds) =>
          eds.map((edge) => ({ ...edge, selected: false })).concat(newEdges)
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nodes, edges, setNodes, setEdges]);

  const designId = design.design_id;

  const save = useCallback(
    async function save({ keepalive = false } = {}) {
      if (savingRef.current || conflictRef.current) return;
      const data = toSaveData(toObject());
      const json = JSON.stringify(data);
      if (json === lastSavedRef.current) return;

      savingRef.current = true;
      setSaveStatus('saving');
      let retryable = false;
      try {
        const { design: saved } = await api.put(
          `/designs/${designId}`,
          { version: versionRef.current, data },
          { keepalive },
        );
        versionRef.current = saved.version;
        lastSavedRef.current = json;
        setSaveStatus('saved');
      } catch (err) {
        if (err.status === 409) {
          conflictRef.current = true;
          setSaveStatus('conflict');
        } else {
          setSaveStatus('error');
          retryable = !err.status;
        }
      } finally {
        savingRef.current = false;
      }

      // Pick up edits made while the request was in flight.
      const needsAnother =
        !conflictRef.current && JSON.stringify(toSaveData(toObject())) !== lastSavedRef.current;
      if (retryable || needsAnother) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = setTimeout(save, retryable ? RETRY_MS : SAVE_DEBOUNCE_MS);
      }
    },
    [designId, toObject],
  );

  useEffect(() => {
    const timer = setTimeout(save, SAVE_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [nodes, edges, save]);

  useEffect(() => {
    const flush = () => save({ keepalive: true });
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      clearTimeout(retryTimerRef.current);
      flush();
    };
  }, [save]);

  const onConnect = useCallback(
    (params) =>
      setEdges((eds) =>
        addEdge({ ...params, ...buildMarkers(arrowMode) }, eds)
      ),
    [arrowMode, setEdges]
  );

  const changeArrowMode = useCallback(
    (mode) => {
      setArrowMode(mode);
      setEdges((eds) =>
        eds.map((e) => (e.selected ? { ...e, ...buildMarkers(mode) } : e))
      );
    },
    [setEdges]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const raw = event.dataTransfer.getData('application/hlsd-node');
      if (!raw) return;
      const item = JSON.parse(raw);

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      setNodes((nds) => nds.concat(buildNode(item, position)));
    },
    [screenToFlowPosition, setNodes]
  );

  const addNodeAtCenter = useCallback(
    (item) => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (!rect) return;
      const jitter = () => (Math.random() - 0.5) * 60;
      const position = screenToFlowPosition({
        x: rect.left + rect.width / 2 + jitter(),
        y: rect.top + rect.height / 2 + jitter(),
      });
      setNodes((nds) => nds.concat(buildNode(item, position)));
    },
    [screenToFlowPosition, setNodes]
  );

  const selectMode = toolMode === 'select';
  const viewportProps = initial.viewport
    ? { defaultViewport: initial.viewport }
    : { fitView: true };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100vw',
        height: '100vh',
      }}
    >
      <AppHeader
        title={design.name}
        saveStatus={saveStatus}
        onAskAi={() => setAiOpen((v) => !v)}
      />
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
      <Sidebar onAddNode={addNodeAtCenter} />
      <div
        ref={wrapperRef}
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          position: 'relative',
          '--xy-edge-stroke-default': colors.edge,
          '--xy-edge-stroke-selected-default': colors.accent,
        }}
      >
        <Toolbar
          arrowMode={arrowMode}
          onArrowMode={changeArrowMode}
          toolMode={toolMode}
          onToolMode={setToolMode}
        />
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onMoveEnd={() => save()}
          nodeTypes={nodeTypes}
          colorMode={theme}
          style={{ background: colors.canvas }}
          connectionMode="loose"
          deleteKeyCode={['Delete', 'Backspace']}
          multiSelectionKeyCode={['Meta', 'Control', 'Shift']}
          selectionOnDrag={selectMode}
          panOnDrag={selectMode ? [1, 2] : true}
          panOnScroll
          selectNodesOnDrag={false}
          {...viewportProps}
        >
          <Background gap={22} size={1.5} color={colors.dot} />
          <Controls />
          <MiniMap pannable zoomable />
        </ReactFlow>
      </div>
      <AskAiPanel
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        getBoard={() => describeBoard(nodes, edges)}
      />
      </div>
    </div>
  );
}

function Message({ children }) {
  const { colors } = useTheme();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <AppHeader />
      <div style={{ padding: 24, fontSize: 14, color: colors.muted }}>{children}</div>
    </div>
  );
}

export default function Whiteboard({ designId }) {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/designs/${designId}`)
      .then(({ design }) => {
        if (cancelled) return;
        resetIdCounter(design.data.nodes);
        setState({ status: 'ready', design });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({
          status: 'error',
          message: err.status === 404 ? 'Design not found.' : err.message,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [designId]);

  if (state.status === 'loading') return <Message>Loading design…</Message>;
  if (state.status === 'error') return <Message>{state.message}</Message>;

  return (
    <ReactFlowProvider>
      <Canvas design={state.design} />
    </ReactFlowProvider>
  );
}
