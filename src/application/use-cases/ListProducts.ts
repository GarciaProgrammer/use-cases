import { Product } from '../../domain/entities/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';

export interface ListProductsRequest {
  category?: string;
}

export interface ListProductsResponse {
  products: Product[];
}

export class ListProducts {
  constructor(private productRepository: ProductRepository) {}

  async execute(request: ListProductsRequest = {}): Promise<ListProductsResponse> {
    let products: Product[];

    if (request.category) {
      products = await this.productRepository.findByCategory(request.category);
    } else {
      products = await this.productRepository.findAll();
    }

    return {
      products
    };
  }
}
