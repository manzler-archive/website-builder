import { useState } from "react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Canvas } from "./Canvas";
import {
  type Node,
  type NodeProps,
  type NodeType,
  type Spacing,
  type TextSize,
  type FontWeight,
  type TextAlign,
  type Color,
  type ColorShade,
  type BorderRadius,
  type Shadow,
  buildClassName,
  SPACING_OPTIONS,
  TEXT_SIZE_OPTIONS,
  FONT_WEIGHT_OPTIONS,
  TEXT_ALIGN_OPTIONS,
  COLOR_OPTIONS,
  COLOR_SHADE_OPTIONS,
  BORDER_RADIUS_OPTIONS,
  SHADOW_OPTIONS,
  formatOptionLabel,
} from "./RenderNode";
import {
  NativeSelect,
  NativeSelectOption,
} from "./components/ui/native-select";
import { SelectOptions } from "./components/SelectOptions";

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
    props: { padding: "8" },
    children: [],
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedNode = selectedId ? findNodeById(tree, selectedId) : null;

  const handleAddItem = (
    e: React.MouseEvent<HTMLButtonElement>,
    type: NodeType,
    props: NodeProps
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
    handleAddItem(e, "section", {
      padding: "4",
      border: true,
      borderRadius: "md",
    });
  };

  const addParagraph = (e: React.MouseEvent<HTMLButtonElement>) => {
    handleAddItem(e, "paragraph", { text: "New Paragraph" });
  };

  const updateNodeProps = (id: string, newProps: NodeProps) => {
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

      // Build className from structured props
      const className = node.props ? buildClassName(node.props) : "";
      const propsStr = className ? `className="${className}"` : "";

      const hasChildren = node.children && node.children.length > 0;
      const hasText = node.props?.text;

      let childrenCode = "";
      if (hasChildren && node.children) {
        childrenCode = `\n${node.children
          .map((child) => generateCode(child, indent + 1))
          .join("\n")}\n${spaces}`;
      } else if (hasText && node.props) {
        childrenCode = node.props.text || "";
      }

      switch (node.type) {
        case "section":
          return `${spaces}<div ${propsStr}>${childrenCode}</div>`;
        case "heading":
          return `${spaces}<h1 ${propsStr}>${childrenCode}</h1>`;
        case "paragraph":
          return `${spaces}<p ${propsStr}>${childrenCode}</p>`;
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

      <div className="w-64 border-l p-4 bg-gray-50 overflow-y-auto">
        <h2 className="font-bold mb-4">Props</h2>
        {selectedNode ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Type</label>
              <div className="text-sm text-gray-600">{selectedNode.type}</div>
            </div>

            {/* Text content for text elements */}
            {(selectedNode.type === "heading" ||
              selectedNode.type === "paragraph" ||
              selectedNode.type === "button") && (
              <div>
                <label className="text-sm font-medium mb-1 block">Text</label>
                <Input
                  value={selectedNode.props?.text || ""}
                  onChange={(e) =>
                    updateNodeProps(selectedId!, {
                      ...selectedNode.props,
                      text: e.target.value,
                    })
                  }
                />
              </div>
            )}

            {/* Typography */}
            {(selectedNode.type === "heading" ||
              selectedNode.type === "paragraph") && (
              <>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Text Size
                  </label>
                  <NativeSelect
                    value={selectedNode.props?.textSize || ""}
                    onChange={(e) =>
                      updateNodeProps(selectedId!, {
                        ...selectedNode.props,
                        textSize: e.target.value as TextSize | undefined,
                      })
                    }
                  >
                    <SelectOptions
                      options={TEXT_SIZE_OPTIONS}
                      formatLabel={(value) =>
                        value.includes("xl")
                          ? value.toUpperCase()
                          : formatOptionLabel(value)
                      }
                    />
                  </NativeSelect>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Font Weight
                  </label>
                  <NativeSelect
                    value={selectedNode.props?.fontWeight || ""}
                    onChange={(e) =>
                      updateNodeProps(selectedId!, {
                        ...selectedNode.props,
                        fontWeight: e.target.value as FontWeight | undefined,
                      })
                    }
                  >
                    <SelectOptions options={FONT_WEIGHT_OPTIONS} />
                  </NativeSelect>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Text Align
                  </label>
                  <NativeSelect
                    value={selectedNode.props?.textAlign || ""}
                    onChange={(e) =>
                      updateNodeProps(selectedId!, {
                        ...selectedNode.props,
                        textAlign: e.target.value as TextAlign | undefined,
                      })
                    }
                  >
                    <SelectOptions options={TEXT_ALIGN_OPTIONS} />
                  </NativeSelect>
                </div>
              </>
            )}

            {/* Colors */}
            <div>
              <label className="text-sm font-medium mb-1 block">
                Text Color
              </label>
              <div className="flex gap-2">
                <NativeSelect
                  value={
                    selectedNode.props?.textColor === "white" ||
                    selectedNode.props?.textColor === "black"
                      ? selectedNode.props.textColor
                      : selectedNode.props?.textColor?.split("-")[0] || ""
                  }
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "white" || value === "black") {
                      updateNodeProps(selectedId!, {
                        ...selectedNode.props,
                        textColor: value,
                      });
                    } else if (value) {
                      const color = value as Color;
                      const shade =
                        selectedNode.props?.textColor?.split("-")[1] || "600";
                      updateNodeProps(selectedId!, {
                        ...selectedNode.props,
                        textColor:
                          `${color}-${shade}` as `${Color}-${ColorShade}`,
                      });
                    } else {
                      updateNodeProps(selectedId!, {
                        ...selectedNode.props,
                        textColor: undefined,
                      });
                    }
                  }}
                >
                  <NativeSelectOption value="">None</NativeSelectOption>
                  <NativeSelectOption value="white">White</NativeSelectOption>
                  <NativeSelectOption value="black">Black</NativeSelectOption>
                  <SelectOptions options={COLOR_OPTIONS} includeEmpty={false} />
                </NativeSelect>
                {selectedNode.props?.textColor &&
                  selectedNode.props.textColor !== "white" &&
                  selectedNode.props.textColor !== "black" &&
                  selectedNode.props.textColor.includes("-") && (
                    <NativeSelect
                      value={
                        selectedNode.props.textColor.split("-")[1] || "600"
                      }
                      onChange={(e) => {
                        const color = selectedNode.props?.textColor?.split(
                          "-"
                        )[0] as Color;
                        const shade = e.target.value as ColorShade;
                        updateNodeProps(selectedId!, {
                          ...selectedNode.props,
                          textColor:
                            `${color}-${shade}` as `${Color}-${ColorShade}`,
                        });
                      }}
                    >
                      <SelectOptions
                        options={COLOR_SHADE_OPTIONS}
                        includeEmpty={false}
                      />
                    </NativeSelect>
                  )}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">
                Background Color
              </label>
              <div className="flex gap-2">
                <NativeSelect
                  value={
                    selectedNode.props?.backgroundColor === "white" ||
                    selectedNode.props?.backgroundColor === "black"
                      ? selectedNode.props.backgroundColor
                      : selectedNode.props?.backgroundColor?.split("-")[0] || ""
                  }
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "white" || value === "black") {
                      updateNodeProps(selectedId!, {
                        ...selectedNode.props,
                        backgroundColor: value,
                      });
                    } else if (value) {
                      const color = value as Color;
                      const shade =
                        selectedNode.props?.backgroundColor?.split("-")[1] ||
                        "500";
                      updateNodeProps(selectedId!, {
                        ...selectedNode.props,
                        backgroundColor:
                          `${color}-${shade}` as `${Color}-${ColorShade}`,
                      });
                    } else {
                      updateNodeProps(selectedId!, {
                        ...selectedNode.props,
                        backgroundColor: undefined,
                      });
                    }
                  }}
                >
                  <NativeSelectOption value="">None</NativeSelectOption>
                  <NativeSelectOption value="white">White</NativeSelectOption>
                  <NativeSelectOption value="black">Black</NativeSelectOption>
                  <NativeSelectOption value="gray">Gray</NativeSelectOption>
                  <NativeSelectOption value="blue">Blue</NativeSelectOption>
                  <NativeSelectOption value="red">Red</NativeSelectOption>
                  <NativeSelectOption value="green">Green</NativeSelectOption>
                  <NativeSelectOption value="yellow">Yellow</NativeSelectOption>
                  <NativeSelectOption value="purple">Purple</NativeSelectOption>
                  <NativeSelectOption value="pink">Pink</NativeSelectOption>
                  <NativeSelectOption value="indigo">Indigo</NativeSelectOption>
                </NativeSelect>
                {selectedNode.props?.backgroundColor &&
                  selectedNode.props.backgroundColor !== "white" &&
                  selectedNode.props.backgroundColor !== "black" &&
                  selectedNode.props.backgroundColor.includes("-") && (
                    <NativeSelect
                      value={
                        selectedNode.props.backgroundColor.split("-")[1] ||
                        "500"
                      }
                      onChange={(e) => {
                        const color =
                          selectedNode.props?.backgroundColor?.split(
                            "-"
                          )[0] as Color;
                        const shade = e.target.value as ColorShade;
                        updateNodeProps(selectedId!, {
                          ...selectedNode.props,
                          backgroundColor:
                            `${color}-${shade}` as `${Color}-${ColorShade}`,
                        });
                      }}
                    >
                      <SelectOptions
                        options={COLOR_SHADE_OPTIONS}
                        includeEmpty={false}
                      />
                    </NativeSelect>
                  )}
              </div>
            </div>

            {/* Spacing */}
            <div>
              <label className="text-sm font-medium mb-1 block">Padding</label>
              <NativeSelect
                value={selectedNode.props?.padding || ""}
                onChange={(e) =>
                  updateNodeProps(selectedId!, {
                    ...selectedNode.props,
                    padding: e.target.value as Spacing | undefined,
                  })
                }
              >
                <SelectOptions options={SPACING_OPTIONS} emptyLabel="None" />
              </NativeSelect>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Margin</label>
              <NativeSelect
                value={selectedNode.props?.margin || ""}
                onChange={(e) =>
                  updateNodeProps(selectedId!, {
                    ...selectedNode.props,
                    margin: e.target.value as Spacing | undefined,
                  })
                }
              >
                <SelectOptions options={SPACING_OPTIONS} emptyLabel="None" />
              </NativeSelect>
            </div>

            {/* Borders */}
            <div>
              <label className="text-sm font-medium mb-1 block">
                Border Radius
              </label>
              <NativeSelect
                value={selectedNode.props?.borderRadius || ""}
                onChange={(e) =>
                  updateNodeProps(selectedId!, {
                    ...selectedNode.props,
                    borderRadius: e.target.value as BorderRadius | undefined,
                  })
                }
              >
                <SelectOptions
                  options={BORDER_RADIUS_OPTIONS}
                  emptyLabel="None"
                />
              </NativeSelect>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Shadow</label>
              <NativeSelect
                value={selectedNode.props?.shadow || ""}
                onChange={(e) =>
                  updateNodeProps(selectedId!, {
                    ...selectedNode.props,
                    shadow: e.target.value as Shadow | undefined,
                  })
                }
              >
                <SelectOptions options={SHADOW_OPTIONS} emptyLabel="None" />
              </NativeSelect>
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
