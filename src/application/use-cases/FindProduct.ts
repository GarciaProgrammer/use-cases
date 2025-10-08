import { Product } from '../../domain/entities/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';

export interface FindProductRequest {
  id: string;
}

export interface FindProductResponse {
  product: Product | null;
}

export class FindProduct {
  constructor(private productRepository: ProductRepository) {}

  async execute(request: FindProductRequest): Promise<FindProductResponse> {
    const product = await this.productRepository.findById(request.id);

    return {
      product
    };
  }
}
