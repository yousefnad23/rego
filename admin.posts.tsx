import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ImageUploader } from "@/components/ImageUploader";
import { Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { adminUpdate, adminInsert, adminDelete } from "@/lib/admin-api";

export const Route = createFileRoute("/admin/posts")({ component: AdminPosts });

type Pst = { id?: string; title: string; content: string; image_url: string | null };
const empty: Pst = { title: "", content: "", image_url: null };

function AdminPosts() {
  const [items, setItems] = useState<(Pst & { id: string })[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Pst>(empty);
  const load = () => supabase.from("posts").select("*").order("created_at", { ascending: false }).then(({ data }) => setItems((data ?? []) as never));
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      if (form.id) { const { id, ...rest } = form; await adminUpdate("posts", id!, rest); }
      else await adminInsert("posts", form);
      toast.success("تم النشر"); setOpen(false); setForm(empty); load();
    } catch (e) { toast.error((e as Error).message); }
  };
  const del = async (id: string) => { if (!confirm("حذف؟")) return; try { await adminDelete("posts", id); load(); } catch (e) { toast.error((e as Error).message); } };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold">المنشورات</h2>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setForm(empty); }}>
          <DialogTrigger asChild><Button className="bg-gradient-brand text-primary-foreground"><Plus className="ml-1 h-4 w-4" /> منشور جديد</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{form.id ? "تعديل" : "منشور جديد"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>العنوان</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div><Label>المحتوى</Label><Textarea rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></div>
              <div><Label>الصورة</Label><ImageUploader folder="posts" value={form.image_url} onChange={(url) => setForm({ ...form, image_url: url })} /></div>
              <Button onClick={save} className="w-full bg-gradient-brand text-primary-foreground">حفظ</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-3">
        {items.map((p) => (
          <div key={p.id} className="flex items-center gap-4 rounded-2xl glass p-3">
            <div className="h-14 w-14 overflow-hidden rounded-xl bg-gradient-spotlight">
              {p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="flex-1"><h3 className="font-bold">{p.title}</h3><p className="line-clamp-1 text-xs text-muted-foreground">{p.content}</p></div>
            <Button size="icon" variant="ghost" onClick={() => { setForm(p as Pst); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" onClick={() => del(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </div>
        ))}
      </div>
    </div>
  );
}
