import { adminMutate } from "./admin.functions";

const PWD_KEY = "rawjo_admin_pwd";

export function setAdminPassword(pwd: string) {
  sessionStorage.setItem(PWD_KEY, pwd);
}
export function getAdminPassword(): string {
  return typeof window !== "undefined" ? sessionStorage.getItem(PWD_KEY) || "" : "";
}

export async function adminUpdate(table: "orders" | "products" | "offers" | "posts", id: string, data: Record<string, unknown>) {
  return adminMutate({ data: { password: getAdminPassword(), table, action: "update", id, data } });
}
export async function adminInsert(table: "orders" | "products" | "offers" | "posts", data: Record<string, unknown>) {
  return adminMutate({ data: { password: getAdminPassword(), table, action: "insert", data } });
}
export async function adminDelete(table: "orders" | "products" | "offers" | "posts", id: string) {
  return adminMutate({ data: { password: getAdminPassword(), table, action: "delete", id } });
}
