import Nav from "./Nav";

/** Inner-page top: the menu, then an oversized title that the next block overlaps. */
export default function PageHead({ title, active }: { title: string; active?: string }) {
  return (
    <div className="page-head">
      <Nav active={active} />
      <h1>{title}</h1>
    </div>
  );
}
