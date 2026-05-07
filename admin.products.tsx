import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ImageUploader } from "@/components/ImageUploader";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminUpdate, adminInsert, adminDelete } from "@/lib/admin-api";

export const Route = createFileRoute("/admin/products")({
  component: AdminProducts,
});

type P = { id?: string; name: string; description: string; price: number; compare_at_price: number | null; image_url: string | null; category: string; stock: number; featured: boolean };
const empty: P = { name: "", description: "", price: 0, compare_at_price: null, image_url: null, category: "", stock: 0, featured: false };

function AdminProducts() {
  const [items, setItems] = useState<(P & { id: string })[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<P>(empty);

  const load = () => supabase.from("products").select("*").order("created_at", { ascending: false }).then(({ data }) => setItems((data ?? []) as never));
  useEffect(() => { load(); }, []);

  const save = async () => {
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock), compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null };
    try {
      if (form.id) { const { id, ...rest } = payload; await adminUpdate("products", id!, rest); }
      else await adminInsert("products", payload);
      toast.success("تم الحفظ"); setOpen(false); setForm(empty); load();
    } catch (e) { toast.error((e as Error).message); }
  };
  const del = async (id: string) => {
    if (!confirm("حذف المنتج؟")) return;
    try { await adminDelete("products", id); toast.success("تم الحذف"); load(); }
    catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold">المنتجات</h2>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setForm(empty); }}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-brand text-primary-foreground"><Plus className="ml-1 h-4 w-4" /> منتج جديد</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{form.id ? "تعديل" : "منتج جديد"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>الاسم</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>الوصف</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>السعر</Label><Input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
                <div><Label>السعر قبل الخصم</Label><Input type="number" step="0.01" value={form.compare_at_price ?? ""} onChange={(e) => setForm({ ...form, compare_at_price: e.target.value ? Number(e.target.value) : null })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>الفئة</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
                <div><Label>المخزون</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
              </div>
              <div className="flex items-center gap-2"><Switch checked={form.featured} onCheckedChange={(v) => setForm({ ...form, featured: v })} /><Label>مميز</Label></div>
              <div><Label>الصورة</Label><ImageUploader value={form.image_url} onChange={(url) => setForm({ ...form, image_url: url })} /></div>
              <Button onClick={save} className="w-full bg-gradient-brand text-primary-foreground">حفظ</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-3">
        {items.length === 0 && <div className="rounded-2xl glass p-8 text-center text-muted-foreground">لا توجد منتجات</div>}
        {items.map((p) => (
          <div key={p.id} className="flex items-center gap-4 rounded-2xl glass p-3">
            <div className="h-16 w-16 overflow-hidden rounded-xl bg-muted">
              {p.image_url ? <img src={p.image_url} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gradient-brand" />}
            </div>
            <div className="flex-1">
              <h3 className="font-bold">{p.name}</h3>
              <p className="text-sm text-muted-foreground">{p.category} · مخزون: {p.stock}</p>
            </div>
            <span className="text-gradient font-extrabold">{p.price} ج.م</span>
            <Button size="icon" variant="ghost" onClick={() => { setForm(p as P); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" onClick={() => del(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </div>
        ))}
      </div>
    </div>
  );
}
