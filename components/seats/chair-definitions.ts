export type ChairShape =
  | "rect"
  | "rounded_rect"
  | "sofa"
  | "wheelchair"
  | "circle";

export interface ChairDefinition {
  shape: ChairShape;
  name: string;
  description: string;
  width: number;
  height: number;
}

export const CHAIR_DEFINITIONS: ChairDefinition[] = [
  {
    shape: "rect",
    name: "Standard",
    description: "Classic cinema seat · 32×32",
    width: 32,
    height: 32,
  },
  {
    shape: "rounded_rect",
    name: "VIP Recliner",
    description: "Plush headrest & footrest · 38×38",
    width: 38,
    height: 38,
  },
  {
    shape: "sofa",
    name: "Couple Loveseat",
    description: "Double-wide twin sofa · 70×34",
    width: 70,
    height: 34,
  },
  {
    shape: "wheelchair",
    name: "Accessible Bay",
    description: "Wheelchair space · 36×36",
    width: 36,
    height: 36,
  },
  {
    shape: "circle",
    name: "Lounge Pod",
    description: "Round swivel booth · 34×34",
    width: 34,
    height: 34,
  },
];

export const CHAIR_BY_SHAPE: Record<ChairShape, ChairDefinition> =
  Object.fromEntries(CHAIR_DEFINITIONS.map((c) => [c.shape, c])) as Record<
    ChairShape,
    ChairDefinition
  >;

export function getChairDefinition(shape?: string | null): ChairDefinition {
  if (shape && shape in CHAIR_BY_SHAPE) {
    return CHAIR_BY_SHAPE[shape as ChairShape];
  }
  return CHAIR_BY_SHAPE.rect;
}
