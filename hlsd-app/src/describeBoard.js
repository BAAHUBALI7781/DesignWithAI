const MAX_BOARD_CHARS = 20000;

// Compact text form of the whiteboard for the AI; positions and styling are left out.
export function describeBoard(nodes, edges) {
  if (!nodes.length) return 'The board is empty.';

  const notes = nodes
    .filter((n) => n.type === 'text' && n.data.text?.trim())
    .map((n) => `${n.id}: ${JSON.stringify(n.data.text.trim())}`);
  const components = nodes
    .filter((n) => n.type === 'shape')
    .map((n) => `${n.id}: ${JSON.stringify(n.data.label)} (${n.data.shape})`);
  const connections = edges.map((e) => {
    if (e.markerStart && e.markerEnd) return `${e.source} <-> ${e.target}`;
    if (e.markerStart) return `${e.target} -> ${e.source}`;
    return `${e.source} -> ${e.target}`;
  });

  const section = (title, lines) => `${title}:\n${lines.join('\n') || 'none'}`;
  return [
    section('Notes', notes),
    section('Components', components),
    section('Connections', connections),
  ]
    .join('\n\n')
    .slice(0, MAX_BOARD_CHARS);
}
