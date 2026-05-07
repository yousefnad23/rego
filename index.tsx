import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles, Truck, Shield, Headphones, Star } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import { ProductCard, type Product } from "@/components/ProductCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rawjo Shop — الرئيسية" },
      { name: "description", content: "اكتشف أحدث المنتجات والعروض الحصرية في Rawjo Shop." },
    ],
  }),
  component: Home,
});

function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [offers, setOffers] = useState<{ id: string; title: string; description: string | null; image_url: string | null; discount_percent: number | null }[]>([]);

  useEffect(() => {
    supabase.from("products").select("*").order("created_at", { ascending: false }).limit(8)
      .then(({ data }) => setFeatured((data ?? []) as Product[]));
    supabase.from("offers").select("*").eq("active", true).limit(3)
      .then(({ data }) => setOffers(data ?? []));
  }, []);

  return (
    <div className="space-y-24">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl shadow-glow animate-fade-in">
        <img src={heroBg} alt="" width={1920} height={1080} className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="relative z-10 grid gap-6 px-6 py-16 md:grid-cols-2 md:px-14 md:py-24">
          <div className="space-y-6 animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              تجربة تسوق جديدة كلياً
            </span>
            <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">
              تسوق <span className="text-gradient neon-text">بأناقة</span>،<br /> عش <span className="text-gradient">التميّز</span>.
            </h1>
            <p className="max-w-md text-base text-foreground/80 md:text-lg">
              منتجات مختارة بعناية، عروض حصرية يومية، وتوصيل سريع — كل ده في مكان واحد.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/shop">
                <Button size="lg" className="gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90">
                  ابدأ التسوق <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/offers">
                <Button size="lg" variant="outline" className="glass">العروض الحصرية</Button>
              </Link>
            </div>
            <div className="flex items-center gap-1 pt-2 text-sm text-muted-foreground">
              {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-accent text-accent" />)}
              <span className="mr-2">+10K عميل سعيد</span>
            </div>
          </div>
          <div className="relative hidden md:block">
            <div className="animate-float absolute right-10 top-10 h-48 w-48 rounded-3xl bg-gradient-brand opacity-80 shadow-glow" />
            <div className="animate-float absolute bottom-10 left-10 h-32 w-32 rounded-full bg-gradient-spotlight opacity-90 shadow-glow" style={{ animationDelay: "-2s" }} />
            <div className="animate-pulse-glow absolute right-1/3 top-1/3 h-24 w-24 rounded-2xl bg-accent/80" />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="grid gap-4 md:grid-cols-4">
        {[
          { icon: Truck, t: "شحن سريع", d: "توصيل خلال 48 ساعة" },
          { icon: Shield, t: "دفع آمن", d: "حماية كاملة لبياناتك" },
          { icon: Headphones, t: "دعم 24/7", d: "نحن دائماً معك" },
          { icon: Sparkles, t: "جودة مضمونة", d: "منتجات أصلية 100%" },
        ].map(({ icon: Icon, t, d }, i) => (
          <div key={t} className="hover-lift glass rounded-2xl p-5 animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-brand text-primary-foreground shadow-soft">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-bold">{t}</h3>
            <p className="text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      {/* OFFERS marquee */}
      {offers.length > 0 && (
        <section>
          <div className="overflow-hidden rounded-2xl glass py-3">
            <div className="animate-marquee flex gap-12 whitespace-nowrap text-sm">
              {[...offers, ...offers].map((o, i) => (
                <span key={i} className="inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-gradient">{o.title}</span>
                  {o.discount_percent && <span className="rounded-full bg-gradient-brand px-2 py-0.5 text-xs text-primary-foreground">خصم {o.discount_percent}%</span>}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED PRODUCTS */}
      <section>
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-extrabold md:text-4xl">منتجات <span className="text-gradient">مميّزة</span></h2>
            <p className="mt-2 text-muted-foreground">اختياراتنا الأحدث لك</p>
          </div>
          <Link to="/shop"><Button variant="outline" className="glass">عرض الكل</Button></Link>
        </div>
        {featured.length === 0 ? (
          <div className="rounded-2xl glass p-12 text-center text-muted-foreground">لا توجد منتجات بعد. قم بإضافة منتجات من لوحة التحكم.</div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p, i) => (
              <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-spotlight p-12 text-center text-primary-foreground shadow-glow">
        <div className="relative z-10 mx-auto max-w-2xl space-y-4">
          <h2 className="text-3xl font-extrabold md:text-4xl">انضم لعائلة Rawjo</h2>
          <p>سجّل حسابك واستمتع بعروض حصرية وتوصيات مخصصة لك.</p>
          <Link to="/auth"><Button size="lg" variant="secondary" className="text-foreground">إنشاء حساب</Button></Link>
        </div>
      </section>
    </div>
  );
}
