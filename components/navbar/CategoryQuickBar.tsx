import { getCategory } from "@/services/category.service";
import CategoryQuickBarClient from "./CategoryQuickBarClient";

export default async function CategoryQuickBar() {
  try {
    const data = await getCategory({ page: 1, limit: 12 });
    const categories = data?.items ?? [];
    if (categories.length === 0) return null;
    return <CategoryQuickBarClient categories={categories} />;
  } catch {
    return null;
  }
}
