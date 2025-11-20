export type NodeType = "section" | "heading" | "paragraph" | "button";

export type Spacing =
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "8"
  | "10"
  | "12"
  | "16"
  | "20"
  | "24";
export type TextSize =
  | "xs"
  | "sm"
  | "base"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl"
  | "5xl"
  | "6xl";
export type FontWeight =
  | "normal"
  | "medium"
  | "semibold"
  | "bold"
  | "extrabold";
export type TextAlign = "left" | "center" | "right" | "justify";
export type Color =
  | "gray"
  | "blue"
  | "red"
  | "green"
  | "yellow"
  | "purple"
  | "pink"
  | "indigo";
export type ColorShade =
  | "50"
  | "100"
  | "200"
  | "300"
  | "400"
  | "500"
  | "600"
  | "700"
  | "800"
  | "900";
export type BorderRadius = "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "full";
export type Shadow = "none" | "sm" | "md" | "lg" | "xl" | "2xl";

export const SPACING_OPTIONS: Spacing[] = [
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "8",
  "10",
  "12",
  "16",
  "20",
  "24",
];

export const TEXT_SIZE_OPTIONS: TextSize[] = [
  "xs",
  "sm",
  "base",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "4xl",
  "5xl",
  "6xl",
];

export const FONT_WEIGHT_OPTIONS: FontWeight[] = [
  "normal",
  "medium",
  "semibold",
  "bold",
  "extrabold",
];

export const TEXT_ALIGN_OPTIONS: TextAlign[] = [
  "left",
  "center",
  "right",
  "justify",
];

export const COLOR_OPTIONS: Color[] = [
  "gray",
  "blue",
  "red",
  "green",
  "yellow",
  "purple",
  "pink",
  "indigo",
];

export const COLOR_SHADE_OPTIONS: ColorShade[] = [
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
];

export const BORDER_RADIUS_OPTIONS: BorderRadius[] = [
  "none",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
  "full",
];

export const SHADOW_OPTIONS: Shadow[] = ["none", "sm", "md", "lg", "xl", "2xl"];

// Helper function to format option labels
export function formatOptionLabel(value: string): string {
  if (value === "") return "Default";
  if (value === "none") return "None";
  // Capitalize first letter and handle special cases
  if (value.match(/^\d+$/)) return value;
  if (value.includes("xl")) return value.toUpperCase();
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export type NodeProps = {
  // Spacing
  padding?: Spacing;
  paddingX?: Spacing;
  paddingY?: Spacing;
  margin?: Spacing;
  marginX?: Spacing;
  marginY?: Spacing;
  marginTop?: Spacing;
  marginBottom?: Spacing;

  // Typography (for text elements)
  textSize?: TextSize;
  fontWeight?: FontWeight;
  textAlign?: TextAlign;
  textColor?: `${Color}-${ColorShade}` | "white" | "black";

  // Colors (for backgrounds)
  backgroundColor?: `${Color}-${ColorShade}` | "white" | "black";

  // Borders
  border?: boolean;
  borderWidth?: "0" | "1" | "2" | "4" | "8";
  borderRadius?: BorderRadius;

  // Shadows
  shadow?: Shadow;

  // Layout
  display?: "block" | "flex" | "inline-flex" | "grid";
  flexDirection?: "row" | "col";
  width?: "full" | "auto" | "1/2" | "1/3" | "1/4" | "2/3" | "3/4";
  height?: "full" | "auto";

  // Content
  text?: string;
  children?: React.ReactNode;
};

// Helper to build className from structured props
export function buildClassName(props: NodeProps): string {
  const classes: string[] = [];

  if (props.padding) classes.push(`p-${props.padding}`);
  if (props.paddingX) classes.push(`px-${props.paddingX}`);
  if (props.paddingY) classes.push(`py-${props.paddingY}`);
  if (props.margin) classes.push(`m-${props.margin}`);
  if (props.marginX) classes.push(`mx-${props.marginX}`);
  if (props.marginY) classes.push(`my-${props.marginY}`);
  if (props.marginTop) classes.push(`mt-${props.marginTop}`);
  if (props.marginBottom) classes.push(`mb-${props.marginBottom}`);

  if (props.textSize) classes.push(`text-${props.textSize}`);
  if (props.fontWeight) {
    const weightMap: Record<FontWeight, string> = {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
      extrabold: "font-extrabold",
    };
    classes.push(weightMap[props.fontWeight]);
  }
  if (props.textAlign) classes.push(`text-${props.textAlign}`);
  if (props.textColor) {
    classes.push(`text-${props.textColor}`);
  }

  if (props.backgroundColor) classes.push(`bg-${props.backgroundColor}`);

  if (props.border) classes.push("border");
  if (props.borderWidth) classes.push(`border-${props.borderWidth}`);
  if (props.borderRadius) {
    if (props.borderRadius === "none") {
      // no class
    } else {
      classes.push(`rounded-${props.borderRadius}`);
    }
  }

  if (props.shadow && props.shadow !== "none")
    classes.push(`shadow-${props.shadow}`);

  if (props.display) {
    if (props.display === "inline-flex") {
      classes.push("inline-flex");
    } else {
      classes.push(props.display);
    }
  }
  if (props.flexDirection) {
    classes.push(`flex-${props.flexDirection}`);
  }
  if (props.width) {
    if (props.width === "full" || props.width === "auto") {
      classes.push(`w-${props.width}`);
    } else {
      classes.push(`w-${props.width}`);
    }
  }
  if (props.height) classes.push(`h-${props.height}`);

  return classes.join(" ");
}

export type Node = {
  id: string;
  type: NodeType;
  props?: NodeProps;
  children?: Node[];
};

export const COMPONENT_MAP: Record<string, (p: NodeProps) => React.ReactNode> =
  {
    section: (p) => {
      const className = buildClassName(p);
      return <div className={className}>{p.children}</div>;
    },
    heading: (p) => {
      const className = buildClassName({
        ...p,
        textSize: p.textSize || "2xl",
        fontWeight: p.fontWeight || "bold",
      });
      return <h1 className={className}>{p.text || p.children}</h1>;
    },
    paragraph: (p) => {
      const className = buildClassName(p);
      return <p className={className}>{p.text || p.children}</p>;
    },
    button: (p) => {
      const className = buildClassName({
        ...p,
        paddingX: p.paddingX || "4",
        paddingY: p.paddingY || "2",
        backgroundColor:
          p.backgroundColor || ("blue-500" as `${Color}-${ColorShade}`),
        textColor: p.textColor || "white",
        borderRadius: p.borderRadius || "md",
      });
      return <button className={className}>{p.text || p.children}</button>;
    },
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
