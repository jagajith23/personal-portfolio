/**
 * The ruled rows shared by Skills and More projects: a hairline above each
 * row, one below the list, and a label that ends in an arrow which nudges
 * right when its group is hovered.
 */
export const ROW_LIST = "border-b border-zinc-800";
export const ROW = "border-t border-zinc-800";

export function RowArrow({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <span
        aria-hidden
        className="transition-transform duration-200 group-hover:translate-x-1"
      >
        &rarr;
      </span>
    </>
  );
}
