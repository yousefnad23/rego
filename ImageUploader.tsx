import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { toast } from "sonner";

export function ImageUploader({ value, onChange, folder = "products" }: {
  value?: string | null; onChange: (url: string) => void; folder?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const handle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    const path = `${folder}/${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const { error } = await supabase.storage.from("shop").upload(path, file, { upsert: false });
    if (error) { toast.error(error.message); setUploading(false); return; }
    const { data } = supabase.storage.from("shop").getPublicUrl(path);
    onChange(data.publicUrl); setUploading(false); toast.success("تم رفع الصورة");
  };
  return (
    <div className="space-y-2">
      {value && <img src={value} alt="" className="h-32 w-32 rounded-xl object-cover ring-1 ring-border" />}
      <label className="inline-flex">
        <Button type="button" variant="outline" disabled={uploading} asChild>
          <span><Upload className="ml-2 h-4 w-4" /> {uploading ? "..." : "رفع صورة"}</span>
        </Button>
        <input type="file" accept="image/*" className="hidden" onChange={handle} />
      </label>
    </div>
  );
}
