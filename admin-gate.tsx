import { useState, type ReactNode } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { setAdminPassword } from "./admin-api";

const ADMIN_PASSWORD = "Ynada2005#";
const KEY = "rawjo_admin_unlocked";

export function isAdminUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(KEY) === "1";
}

export function AdminGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(isAdminUnlocked());
  const [pwd, setPwd] = useState("");

  if (unlocked) return <>{children}</>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pwd === ADMIN_PASSWORD) {
      sessionStorage.setItem(KEY, "1");
      setAdminPassword(pwd);
      setUnlocked(true);
      toast.success("تم فتح لوحة التحكم 🔓");
    } else {
      toast.error("كلمة السر غير صحيحة");
      setPwd("");
    }
  };

  return (
    <div className="mx-auto max-w-md animate-fade-up">
      <form onSubmit={submit} className="space-y-4 rounded-3xl glass p-8 shadow-glow">
        <div className="text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground shadow-glow">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold">لوحة تحكم الأدمن</h1>
          <p className="mt-1 text-sm text-muted-foreground">أدخل كلمة سر الإدارة للمتابعة</p>
        </div>
        <div>
          <Label>كلمة السر</Label>
          <Input type="password" autoFocus required value={pwd} onChange={(e) => setPwd(e.target.value)} />
        </div>
        <Button type="submit" className="w-full bg-gradient-brand text-primary-foreground shadow-glow">دخول</Button>
      </form>
    </div>
  );
}
