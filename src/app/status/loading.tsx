export default function StatusLoading() {
  return (
    <main
      className="status-customer-surface min-h-screen bg-white pb-20 text-[#181d26]"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading repair status</span>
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
