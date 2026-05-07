import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const ADMIN_PASSWORD = "Ynada2005#";

const schema = z.object({
  password: z.string(),
  table: z.enum(["orders", "products", "offers", "posts"]),
  action: z.enum(["update", "insert", "delete"]),
  id: z.string().optional(),
  data: z.record(z.string(), z.any()).optional(),
});

export const adminMutate = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    if (data.password !== ADMIN_PASSWORD) {
      throw new Error("كلمة السر غير صحيحة");
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tbl: any = supabaseAdmin.from(data.table);
    if (data.action === "update" && data.id && data.data) {
      const { error } = await tbl.update(data.data).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    if (data.action === "insert" && data.data) {
      const { error } = await tbl.insert(data.data);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    if (data.action === "delete" && data.id) {
      const { error } = await tbl.delete().eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    throw new Error("Invalid request");
  });
