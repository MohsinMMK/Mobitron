export default function StatusLoading() {
  return (
    <main
      className="status-customer-surface min-h-screen bg-white pb-20 text-[#181d26]"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading repair status</span>
      <header className="border-b border-[#dddddd] bg-white" aria-hidden="true">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="h-8 w-32 animate-pulse rounded bg-[#eceff2] motion-reduce:animate-none" />
          <span className="h-11 w-28 animate-pulse rounded-xl bg-[#eceff2] motion-reduce:animate-none" />
        </div>
      </header>
      <section
        className="mx-auto grid max-w-5xl gap-6 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]"
        aria-hidden="true"
      >
        <span className="h-80 animate-pulse rounded-xl bg-[#f1f3f5] motion-reduce:animate-none" />
        <span className="h-80 animate-pulse rounded-xl bg-[#f1f3f5] motion-reduce:animate-none" />
      </section>
    </main>
  );
}
