/** Pixel widths (in scene units) of the label and chip pills under each block. */
export const labelWidth = (label: string) => Math.max(68, label.length * 8.6 + 26)
export const chipWidth = (chip: string) => Math.max(46, chip.length * 7.9 + 20)
