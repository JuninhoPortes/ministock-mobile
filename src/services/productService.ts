import { api } from './api';
import { Product, ProductFormData, ProductsResponse } from '../types/product';

type ListProductsParams = {
  limit: number;
  skip: number;
};

type SearchProductsParams = {
  query: string;
};

type ListProductsByCategoryParams = {
  category: string;
  limit?: number;
  skip?: number;
};

export async function listProducts({
  limit,
  skip,
}: ListProductsParams): Promise<ProductsResponse> {
  const { data } = await api.get<ProductsResponse>('/products', {
    params: {
      limit,
      skip,
    },
  });

  return data;
}

export async function searchProducts({
  query,
}: SearchProductsParams): Promise<ProductsResponse> {
  const { data } = await api.get<ProductsResponse>('/products/search', {
    params: {
      q: query,
    },
  });

  return data;
}

export async function listCategories(): Promise<string[]> {
  const { data } = await api.get<string[]>('/products/category-list');

  return data;
}

export async function listProductsByCategory({
  category,
  limit,
  skip,
}: ListProductsByCategoryParams): Promise<ProductsResponse> {
  const { data } = await api.get<ProductsResponse>(
    `/products/category/${category}`,
    {
      params: {
        limit,
        skip,
      },
    }
  );

  return data;
}

export async function getProductById(id: number): Promise<Product> {
  const { data } = await api.get<Product>(`/products/${id}`);

  return data;
}

export async function createProduct(
  product: ProductFormData
): Promise<Product> {
  const { data } = await api.post<Product>('/products/add', product);

  return data;
}

export async function updateProduct(
  id: number,
  product: ProductFormData
): Promise<Product> {
  const { data } = await api.put<Product>(`/products/${id}`, product);

  return data;
}

export async function deleteProduct(id: number): Promise<Product> {
  const { data } = await api.delete<Product>(`/products/${id}`);

  return data;
}