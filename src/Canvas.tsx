import { type Node, COMPONENT_MAP } from "./RenderNode";

export function Canvas({
  tree,
  selectId,
  selectedId,
}: {
  tree: Node;
  selectId: (id: string | null) => void;
  selectedId: string | null;
}) {
  return (
    <div className="border relative bg-white min-h-screen">
      <CanvasNode node={tree} selectId={selectId} selectedId={selectedId} />
    </div>
  );
}

function CanvasNode({
  node,
  selectId,
  selectedId,
}: {
  node: Node;
  selectId: (id: string | null) => void;
  selectedId: string | null;
}) {
  const isSelected = selectedId === node.id;

  const Component = COMPONENT_MAP[node.type];

  if (!Component) {
    return null;
  }

  const childCanvasNodes = node.children?.map((child) => (
    <CanvasNode
      key={child.id}
      node={child}
      selectId={selectId}
      selectedId={selectedId}
    />
  ));

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        selectId(node.id);
      }}
      className={
        isSelected
          ? "outline outline-2 outline-blue-500 outline-offset-2 relative"
          : "relative"
      }
    >
      <Component {...node.props}>{childCanvasNodes}</Component>
    </div>
  );
}
