export function sliceSectionSurfaceClass(
  sliceType: string,
  index: number,
  slices: readonly { slice_type: string }[] = [],
): string {
  if (sliceType === "Hero") {
    return "";
  }
  const safeIndex = typeof index === "number" ? index : 0;
  const nonHeroBefore = slices
    .slice(0, safeIndex)
    .filter((s) => s.slice_type !== "Hero").length;
  const isLight = nonHeroBefore % 2 === 0;
  return isLight ? "bg-white border-t border-pg-royal/10" : "surface-blue bg-pg-royal border-t border-pg-royal";
}
