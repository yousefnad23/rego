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
import { Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { adminUpdate, adminInsert, adminDelete } from "@/lib/admin-api";

export const Route = createFileRoute("/admin/offers")({ component: AdminOffers });

type O = { id?: string; title: string; description: string; image_url: string | null; discount_percent: number | null; active: boolean };
const empty: O = { title: "", description: "", image_url: null, discount_percent: null, active: true };

function AdminOffers() {
  const [items, setItems] = useState<(O & { id: string })[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<O>(empty);
  const load = () => supabase.from("offers").select("*").order("created_at", { ascending: false }).then(({ data }) => setItems((data ?? []) as never));
  useEffect(() => { load(); }, []);

  const save = async () => {
    const payload = { ...form, discount_percent: form.discount_percent ? Number(form.discount_percent) : null };
    try {
      if (form.id) { const { id, ...rest } = payload; await adminUpdate("offers", id!, rest); }
      else await adminInsert("offers", payload);
      toast.success("تم الحفظ"); setOpen(false); setForm(empty); load();
    } catch (e) { toast.error((e as Error).message); }
  };
  const del = async (id: string) => { if (!confirm("حذف؟")) return; try { await adminDelete("offers", id); load(); } catch (e) { toast.error((e as Error).message); } };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold">العروض</h2>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setForm(empty); }}>
          <DialogTrigger asChild><Button className="bg-gradient-brand text-primary-foreground"><Plus className="ml-1 h-4 w-4" /> عرض جديد</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{form.id ? "تعديل" : "عرض جديد"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>العنوان</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div><Label>الوصف</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div><Label>نسبة الخصم %</Label><Input type="number" value={form.discount_percent ?? ""} onChange={(e) => setForm({ ...form, discount_percent: e.target.value ? Number(e.target.value) : null })} /></div>
              <div className="flex items-center gap-2"><Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /><Label>نشط</Label></div>
              <div><Label>الصورة</Label><ImageUploader folder="offers" value={form.image_url} onChange={(url) => setForm({ ...form, image_url: url })} /></div>
              <Button onClick={save} className="w-full bg-gradient-brand text-primary-foreground">حفظ</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-3">
        {items.map((o) => (
          <div key={o.id} className="flex items-center gap-4 rounded-2xl glass p-3">
            <div className="h-14 w-14 overflow-hidden rounded-xl bg-gradient-brand">
              {o.image_url && <img src={o.image_url} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="flex-1"><h3 className="font-bold">{o.title}</h3><p className="text-xs text-muted-foreground">{o.active ? "نشط" : "متوقف"} · خصم {o.discount_percent ?? 0}%</p></div>
            <Button size="icon" variant="ghost" onClick={() => { setForm(o as O); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" onClick={() => del(o.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </div>
        ))}
      </div>
    </div>
  );
}
