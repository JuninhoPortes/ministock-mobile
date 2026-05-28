import { Product } from './product';

export type RootStackParamList = {
  Login: undefined;

  Products:
    | {
        createdProduct?: Product;
        updatedProduct?: Product;
        deletedProductId?: number;
      }
    | undefined;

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