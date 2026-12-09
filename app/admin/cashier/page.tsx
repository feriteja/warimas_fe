import { getCategory } from "@/services/category.service";
import { CategoryItem } from "@/types";
import CashierWorkspace from "./CashierWorkspace";

export default async function AdminCashierPage() {
  let categories: CategoryItem[] = [];
  try {
    const res = await getCategory({ page: 1, limit: 20 });
    categories = res?.items ?? [];
  } catch (error) {
    console.error("Failed to fetch categories for cashier:", error);
  }

  return <CashierWorkspace initialCategories={categories} />;
}
