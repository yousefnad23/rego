import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "تسجيل الدخول — Rawjo Shop" }] }),
  component: AuthPage,
});

function AuthPage() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [signup, setSignup] = useState({ name: "", email: "", password: "" });

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const { error } = await supabase.auth.signInWithPassword(login);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("أهلاً بك!"); nav({ to: "/" });
  };
  const doSignup = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: signup.email, password: signup.password,
      options: { emailRedirectTo: `${window.location.origin}/`, data: { full_name: signup.name } },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("تم إنشاء الحساب! 🎉"); nav({ to: "/" });
  };

  return (
    <div className="mx-auto max-w-md animate-fade-up">
      <div className="rounded-3xl glass p-8 shadow-glow">
        <h1 className="mb-6 text-center text-3xl font-extrabold">
          مرحباً في <span className="text-gradient">Rawjo</span>
        </h1>
        <Tabs defaultValue="login">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">دخول</TabsTrigger>
            <TabsTrigger value="signup">إنشاء حساب</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <form onSubmit={doLogin} className="space-y-4 pt-4">
              <div><Label>البريد الإلكتروني</Label><Input type="email" required value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} /></div>
              <div><Label>كلمة المرور</Label><Input type="password" required value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} /></div>
              <Button disabled={loading} className="w-full bg-gradient-brand text-primary-foreground shadow-glow">{loading ? "..." : "دخول"}</Button>
            </form>
          </TabsContent>
          <TabsContent value="signup">
            <form onSubmit={doSignup} className="space-y-4 pt-4">
              <div><Label>الاسم</Label><Input required value={signup.name} onChange={(e) => setSignup({ ...signup, name: e.target.value })} /></div>
              <div><Label>البريد الإلكتروني</Label><Input type="email" required value={signup.email} onChange={(e) => setSignup({ ...signup, email: e.target.value })} /></div>
              <div><Label>كلمة المرور</Label><Input type="password" minLength={6} required value={signup.password} onChange={(e) => setSignup({ ...signup, password: e.target.value })} /></div>
              <Button disabled={loading} className="w-full bg-gradient-brand text-primary-foreground shadow-glow">{loading ? "..." : "إنشاء حساب"}</Button>
            </form>
          </TabsContent>
        </Tabs>
        <p className="mt-4 text-center text-xs text-muted-foreground">أول مستخدم يسجّل يصبح أدمن تلقائياً.</p>
      </div>
    </div>
  );
}
