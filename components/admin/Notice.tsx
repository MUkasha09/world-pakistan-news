export function Notices({ sp }: { sp: Record<string, string | undefined> }) {
  return (
    <>
      {sp.error && <div className="notice err">{sp.error}</div>}
      {sp.msg && <div className="notice ok">{sp.msg}</div>}
      {sp.saved && <div className="notice ok">{sp.saved === "published" ? "Saved and published." : "Saved as draft (not visible on the site)."}</div>}
      {sp.notes && (
        <div className="notice warn">
          <strong>AI draft: check before publishing.</strong> {sp.notes}
        </div>
      )}
    </>
  );
}
