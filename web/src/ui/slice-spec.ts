export interface SliceSpec { readonly capLeft: number; readonly capRight: number; readonly tileWidth: number }
export const SliceSpecs = {
  pill: { capLeft: 88, capRight: 88, tileWidth: 0 },
  row: { capLeft: 50, capRight: 50, tileWidth: 0 },
  field: { capLeft: 150, capRight: 70, tileWidth: 47 },
  card: { capLeft: 60, capRight: 60, tileWidth: 0 },
} satisfies Record<string, SliceSpec>
