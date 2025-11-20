export type Node = {
  id: string;
  type: string;
  props?: Record<string, any>;
  children?: Node[];
};

export const COMPONENT_MAP: Record<
  string,
  (p: Record<string, any> & { children?: React.ReactNode }) => React.ReactNode
> = {
  section: (p) => <div {...p}>{p.children}</div>,
  heading: (p) => (
    <h1 className="text-2xl font-bold" {...p}>
      {p.text || p.children}
    </h1>
  ),
  paragraph: (p) => <p {...p}>{p.text || p.children}</p>,
  button: (p) => (
    <button
      {...p}
      className={`px-4 py-2 bg-blue-500 text-white rounded ${p.className || ""}`}
    >
      {p.text || p.children}
    </button>
  ),
};

export function RenderNode({ node }: { node: Node }) {
  const Component = COMPONENT_MAP[node.type];

  if (!Component) {
    return null;
  }

  const childNodes = node.children?.map((child) => (
    <RenderNode key={child.id} node={child} />
  ));

  return <Component {...node.props}>{childNodes}</Component>;
}
