import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Post = { id: string; title: string; content: string | null; image_url: string | null; created_at: string };

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "المدونة — Rawjo Shop" },
      { name: "description", content: "آخر الأخبار والمنشورات." },
    ],
  }),
  component: BlogPage,
});

function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  useEffect(() => {
    supabase.from("posts").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setPosts(data ?? []));
  }, []);
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="rounded-3xl bg-gradient-spotlight p-10 text-primary-foreground shadow-glow">
        <h1 className="text-4xl font-extrabold">المدونة</h1>
        <p className="mt-2 opacity-90">آخر الأخبار والمقالات.</p>
      </div>
      {posts.length === 0 ? (
        <div className="rounded-2xl glass p-12 text-center text-muted-foreground">لا توجد منشورات بعد.</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((p, i) => (
            <article key={p.id} className="hover-lift overflow-hidden rounded-2xl glass animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
              {p.image_url && <img src={p.image_url} alt={p.title} className="aspect-video w-full object-cover" loading="lazy" />}
              <div className="space-y-2 p-6">
                <time className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString("ar-EG")}</time>
                <h3 className="text-xl font-bold">{p.title}</h3>
                <p className="line-clamp-3 text-sm text-muted-foreground whitespace-pre-line">{p.content}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
