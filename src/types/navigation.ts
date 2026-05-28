import { Product } from './product';

export type RootStackParamList = {
  Login: undefined;
  Products: undefined;
  ProductDetail: {
    productId: number;
    product?: Product;
  };
  ProductForm:
    | {
        product?: Product;
      }
    | undefined;
};