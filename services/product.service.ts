import { graphqlFetch } from "@/lib/graphql/fetcher";
import {
  ADD_PRODUCT,
  ADD_PRODUCT_VARIANT,
  UPDATE_PRODUCT_VARIANTS,
} from "@/lib/graphql/mutations";
import {
  GET_PRODUCT_DETAIL,
  GET_PRODUCT_HOME_LIST,
  GET_PRODUCT_LIST,
} from "@/lib/graphql/query/product.query";
import {
  CreateProductInput,
  CreateProductVariantInput,
  PaginationVars,
  ProductFilterInput,
  ProductList,
  ProductsHomeListType,
  ProductSortInput,
  ProductType,
  UpdateProductVariantInput,
  VariantType,
} from "@/types";

export async function addProduct(
  input: CreateProductInput,
): Promise<ProductType> {
  return graphqlFetch<
    { createProduct: ProductType },
    { input: CreateProductInput }
  >(ADD_PRODUCT, {
    variables: { input },
    cache: "no-store",
    isStrict: true,
  }).then((res) => res.createProduct);
}

/**
 * mutation CreateVariants($input: [NewVariant!]!)
 */
export async function addProductVariants(
  input: CreateProductVariantInput[],
): Promise<VariantType[]> {
  return graphqlFetch<
    { createVariants: VariantType[] },
    { input: CreateProductVariantInput[] }
  >(ADD_PRODUCT_VARIANT, {
    variables: { input },
    cache: "no-store",
    isStrict: true,
  }).then((res) => res.createVariants);
}

/**
 * mutation UpdateVariants($input: [UpdateVariant]!)
 */
export async function updateProductVariants(
  input: UpdateProductVariantInput[],
): Promise<VariantType[]> {
  return graphqlFetch<
    { updateVariants: VariantType[] },
    { input: UpdateProductVariantInput[] }
  >(UPDATE_PRODUCT_VARIANTS, {
    variables: { input },
    cache: "no-store",
    isStrict: true,
  }).then((res) => res.updateVariants);
}

/* ----------------------------------
 * Admin Queries
 * ---------------------------------- */

/**
 * query productList(...)
 */
export async function getProductList(
  vars?: PaginationVars,
): Promise<ProductList> {
  return graphqlFetch<{ productList: ProductList }, PaginationVars>(
    GET_PRODUCT_LIST,
    {
      variables: {
        limit: 20,
        page: 1,
        ...vars,
      },
      cache: "force-cache",
    },
  ).then((res) => res.productList);
}

export async function getAdminProductList(
  vars: PaginationVars,
): Promise<ProductList> {
  return graphqlFetch<{ productList: ProductList }, PaginationVars>(
    GET_PRODUCT_LIST,
    {
      variables: {
        limit: 20,
        page: 0,
        ...vars,
      },
      cache: "no-store",
    },
  ).then((res) => res.productList);
}

/* ----------------------------------
 * Public Queries
 * ---------------------------------- */

/**
 * query productsHome
 * (no variables)
 */
export async function getProductHomeList(): Promise<ProductsHomeListType> {
  return graphqlFetch<ProductsHomeListType>(GET_PRODUCT_HOME_LIST, {
    cache: "force-cache",
  });
}

export async function getProductDetail({
  id,
  cookieHeader,
}: {
  id: string;
  cookieHeader?: string;
}): Promise<{ productDetail: ProductType }> {
  return graphqlFetch<{ productDetail: ProductType }>(GET_PRODUCT_DETAIL, {
    cache: "force-cache",
    variables: { productID: id },
    cookieHeader: cookieHeader,
  });
}
