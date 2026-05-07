import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type Product } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "المنتجات — Rawjo Shop" },
      { name: "description", content: "تسوّق كل منتجات Rawjo Shop." },
    ],
  }),
  component: Shop,
});

function Shop() {
  const [items, setItems] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => {
    supabase.from("products").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setItems((data ?? []) as Product[]));
  }, []);
  const filtered = items.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="rounded-3xl bg-gradient-spotlight p-10 text-primary-foreground shadow-glow">
        <h1 className="text-4xl font-extrabold">كل المنتجات</h1>
        <p className="mt-2 opacity-90">اكتشف مجموعتنا الكاملة من المنتجات المختارة.</p>
      </div>
      <Input placeholder="ابحث عن منتج..." value={q} onChange={(e) => setQ(e.target.value)} className="glass max-w-md" />
      {filtered.length === 0 ? (
        <div className="rounded-2xl glass p-12 text-center text-muted-foreground">لا توجد منتجات.</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p, i) => (
            <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
