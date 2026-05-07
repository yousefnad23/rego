export function AnimatedBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="animate-blob absolute -top-32 -right-24 h-[480px] w-[480px] rounded-full bg-gradient-brand" />
      <div className="animate-blob absolute top-1/3 -left-32 h-[420px] w-[420px] rounded-full bg-gradient-spotlight" style={{ animationDelay: "-4s" }} />
      <div className="animate-blob absolute bottom-0 right-1/4 h-[380px] w-[380px] rounded-full bg-gradient-brand" style={{ animationDelay: "-8s" }} />
    </div>
  );
}
