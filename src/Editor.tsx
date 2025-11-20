import { useState } from "react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Canvas } from "./Canvas";
import { type Node } from "./RenderNode";

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function updateNodeInTree(
  tree: Node,
  id: string,
  updater: (node: Node) => Node
): Node {
  if (tree.id === id) {
    return updater(tree);
  }
  if (tree.children) {
    return {
      ...tree,
      children: tree.children.map((child) =>
        updateNodeInTree(child, id, updater)
      ),
    };
  }
  return tree;
}

function findNodeById(tree: Node, id: string): Node | null {
  if (tree.id === id) {
    return tree;
  }
  if (tree.children) {
    for (const child of tree.children) {
      const found = findNodeById(child, id);
      if (found) return found;
    }
  }
  return null;
}

function addChildToNode(tree: Node, parentId: string, newNode: Node): Node {
  if (tree.id === parentId) {
    return {
      ...tree,
      children: [...(tree.children || []), newNode],
    };
  }
  if (tree.children) {
    return {
      ...tree,
      children: tree.children.map((child) =>
        addChildToNode(child, parentId, newNode)
      ),
    };
  }
  return tree;
}

export function Editor() {
  const [tree, setTree] = useState<Node>({
    id: "root",
    type: "section",
    props: { className: "p-8" },
    children: [],
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedNode = selectedId ? findNodeById(tree, selectedId) : null;

  const handleAddItem = (
    e: React.MouseEvent<HTMLButtonElement>,
    type: string,
    props: Record<string, any>
  ) => {
    e.stopPropagation();
    const newNode: Node = {
      id: generateId(),
      type,
      props,
    };

    if (selectedId) {
      setTree((prev) => addChildToNode(prev, selectedId, newNode));
    } else {
      setTree((prev) => addChildToNode(prev, "root", newNode));
    }
  };

  const addHeading = (e: React.MouseEvent<HTMLButtonElement>) => {
    handleAddItem(e, "heading", { text: "New Heading" });
  };

  const addSection = (e: React.MouseEvent<HTMLButtonElement>) => {
    handleAddItem(e, "section", { className: "p-4 border rounded" });
  };

  const addParagraph = (e: React.MouseEvent<HTMLButtonElement>) => {
    handleAddItem(e, "paragraph", { text: "New Paragraph" });
  };

  const updateNodeProps = (id: string, newProps: Record<string, any>) => {
    setTree((prev) =>
      updateNodeInTree(prev, id, (node) => ({
        ...node,
        props: { ...node.props, ...newProps },
      }))
    );
  };

  const exportCode = () => {
    const generateCode = (node: Node, indent = 0): string => {
      const spaces = "  ".repeat(indent);
      const propsStr = node.props
        ? Object.entries(node.props)
            .map(([key, value]) => {
              if (key === "className") {
                return `className="${value}"`;
              }
              if (typeof value === "string") {
                return `${key}="${value}"`;
              }
              return "";
            })
            .filter(Boolean)
            .join(" ")
        : "";

      const hasChildren = node.children && node.children.length > 0;
      const hasText = node.props?.text;

      let childrenCode = "";
      if (hasChildren && node.children) {
        childrenCode = `\n${node.children
          .map((child) => generateCode(child, indent + 1))
          .join("\n")}\n${spaces}`;
      } else if (hasText && node.props) {
        childrenCode = node.props.text;
      }

      switch (node.type) {
        case "section":
          return `${spaces}<div ${propsStr}>${childrenCode}</div>`;
        case "heading":
        case "h1":
          return `${spaces}<h1 ${propsStr}>${childrenCode}</h1>`;
        case "p":
          return `${spaces}<p ${propsStr}>${childrenCode}</p>`;
        case "div":
          return `${spaces}<div ${propsStr}>${childrenCode}</div>`;
        case "button":
          return `${spaces}<button ${propsStr}>${childrenCode}</button>`;
        default:
          return `${spaces}<div ${propsStr}>${childrenCode}</div>`;
      }
    };

    const code = `export default function App() {
  return (
${generateCode(tree, 1)}
  );
}`;

    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "App.tsx";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen">
      <div
        className="w-64 border-r p-4 bg-gray-50"
        onClick={() => setSelectedId(null)}
      >
        <h2 className="font-bold mb-4">Components</h2>
        <div className="space-y-2">
          <Button onClick={addHeading} className="w-full">
            Add Heading
          </Button>
          <Button onClick={addParagraph} className="w-full">
            Add Paragraph
          </Button>
          <Button onClick={addSection} className="w-full">
            Add Section
          </Button>
        </div>
        <div className="mt-8">
          <Button onClick={exportCode} className="w-full" variant="outline">
            Download Code
          </Button>
        </div>
      </div>

      <div
        className="flex-1 overflow-auto p-8"
        onClick={() => setSelectedId(null)}
      >
        <Canvas tree={tree} selectId={setSelectedId} selectedId={selectedId} />
      </div>

      <div className="w-64 border-l p-4 bg-gray-50">
        <h2 className="font-bold mb-4">Props</h2>
        {selectedNode ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Type</label>
              <div className="text-sm text-gray-600">{selectedNode.type}</div>
            </div>
            {selectedNode.type === "heading" || selectedNode.type === "h1" ? (
              <div>
                <label className="text-sm font-medium mb-1 block">Text</label>
                <Input
                  value={selectedNode.props?.text || ""}
                  onChange={(e) =>
                    updateNodeProps(selectedId!, { text: e.target.value })
                  }
                />
              </div>
            ) : null}
            {selectedNode.type === "p" ? (
              <div>
                <label className="text-sm font-medium mb-1 block">Text</label>
                <Input
                  value={selectedNode.props?.text || ""}
                  onChange={(e) =>
                    updateNodeProps(selectedId!, { text: e.target.value })
                  }
                />
              </div>
            ) : null}
            <div>
              <label className="text-sm font-medium mb-1 block">
                Class Name
              </label>
              <Input
                value={selectedNode.props?.className || ""}
                onChange={(e) =>
                  updateNodeProps(selectedId!, { className: e.target.value })
                }
              />
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-500">
            Select a component to edit
          </div>
        )}
      </div>
    </div>
  );
}
