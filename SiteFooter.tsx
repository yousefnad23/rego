import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Mail, Phone, MessageCircle, Facebook, Linkedin, X, ShieldCheck, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const CONTACTS = [
  { icon: Mail, label: "Gmail", value: "ynada21127@gmail.com", href: "mailto:ynada21127@gmail.com", color: "from-red-500 to-orange-500" },
  { icon: Phone, label: "هاتف", value: "01156116972", href: "tel:01156116972", color: "from-blue-500 to-cyan-500" },
  { icon: MessageCircle, label: "واتساب", value: "01156116972", href: "https://wa.me/201156116972", color: "from-green-500 to-emerald-500" },
  { icon: Facebook, label: "فيسبوك", value: "Yousef Nada", href: "https://www.facebook.com/share/1C4yQu5WU4/", color: "from-blue-600 to-indigo-600" },
  { icon: Linkedin, label: "لينكد إن", value: "Yousef Moustafa", href: "https://www.linkedin.com/in/yousef-moustafa-5a254239a", color: "from-sky-600 to-blue-700" },
];

export function SiteFooter() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <footer className="mt-24 border-t border-border/60 glass">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <h3 className="text-xl font-extrabold"><span className="text-gradient">Rawjo</span> Shop</h3>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              متجرك العصري للتسوق الفاخر — جودة، أناقة، وعروض مميزة. توصيل سريع لكل أنحاء الجمهورية، ودعم متواصل 24/7.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {CONTACTS.map((c) => (
                <a key={c.label} href={c.href} target="_blank" rel="noopener noreferrer"
                   className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${c.color} px-3 py-1.5 text-xs font-semibold text-white shadow-soft transition hover:scale-105`}>
                  <c.icon className="h-3.5 w-3.5" /> {c.label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold">روابط سريعة</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-primary">الرئيسية</Link></li>
              <li><Link to="/shop" className="hover:text-primary">المنتجات</Link></li>
              <li><Link to="/offers" className="hover:text-primary">العروض</Link></li>
              <li><Link to="/blog" className="hover:text-primary">المدونة</Link></li>
              <li><Link to="/track" className="hover:text-primary">تتبع طلبك</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold">الإدارة</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/admin" className="inline-flex items-center gap-1 text-primary hover:underline"><ShieldCheck className="h-3.5 w-3.5" /> لوحة التحكم</Link></li>
              <li><Link to="/auth" className="hover:text-primary">حسابي</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border/60 py-5 text-center text-xs">
          <p className="text-muted-foreground">© {new Date().getFullYear()} Rawjo Shop. كل الحقوق محفوظة.</p>
          <p className="mt-2">
            تم عمل الموقع بواسطة{" "}
            <button onClick={() => setOpen(true)}
                    className="inline-flex items-center gap-1 font-bold text-gradient hover:underline">
              <Sparkles className="h-3 w-3" /> يوسف نده
            </button>
          </p>
        </div>
      </footer>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              <span className="text-gradient">يوسف نده</span> — تواصل معي
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 pt-2">
            {CONTACTS.map((c) => (
              <a key={c.label} href={c.href} target="_blank" rel="noopener noreferrer"
                 className="flex items-center gap-3 rounded-2xl bg-muted/40 p-3 transition hover:bg-muted hover:scale-[1.02]">
                <div className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${c.color} text-white shadow-soft`}>
                  <c.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="text-xs text-muted-foreground">{c.label}</div>
                  <div className="text-sm font-semibold">{c.value}</div>
                </div>
              </a>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
