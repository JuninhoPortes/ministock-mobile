import { ImageSourcePropType } from 'react-native';

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  thumbnail?: string;
  localImage?: ImageSourcePropType;
  isLocal?: boolean;
  images?: string[];
};

export type ProductsResponse = {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
};

export type ProductFormData = {
  title: string;
  description: string;
  price: number;
  stock: number;
  category: string;
};