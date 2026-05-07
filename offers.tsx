import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles } from "lucide-react";

type Offer = { id: string; title: string; description: string | null; image_url: string | null; discount_percent: number | null };

export const Route = createFileRoute("/offers")({
  head: () => ({
    meta: [
      { title: "العروض — Rawjo Shop" },
      { name: "description", content: "أحدث العروض الحصرية." },
    ],
  }),
  component: OffersPage,
});

function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  useEffect(() => {
    supabase.from("offers").select("*").eq("active", true).order("created_at", { ascending: false })
      .then(({ data }) => setOffers(data ?? []));
  }, []);
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="rounded-3xl bg-gradient-brand p-10 text-primary-foreground shadow-glow">
        <h1 className="text-4xl font-extrabold">العروض الحصرية</h1>
        <p className="mt-2 opacity-90">خصومات لا تفوّت — لمدة محدودة.</p>
      </div>
      {offers.length === 0 ? (
        <div className="rounded-2xl glass p-12 text-center text-muted-foreground">لا توجد عروض حالياً.</div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((o, i) => (
            <div key={o.id} className="hover-lift relative overflow-hidden rounded-2xl glass animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
              {o.image_url ? (
                <img src={o.image_url} alt={o.title} className="aspect-video w-full object-cover" loading="lazy" />
              ) : (
                <div className="aspect-video bg-gradient-spotlight" />
              )}
              <div className="space-y-2 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{o.title}</h3>
                  {o.discount_percent && <span className="rounded-full bg-gradient-brand px-3 py-1 text-xs font-bold text-primary-foreground">خصم {o.discount_percent}%</span>}
                </div>
                <p className="text-sm text-muted-foreground">{o.description}</p>
                <div className="flex items-center gap-2 pt-2 text-xs text-primary"><Sparkles className="h-4 w-4" /> عرض محدود</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
