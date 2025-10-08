import { Product } from '../../domain/entities/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
}

export interface CreateProductResponse {
  product: Product;
}

export class CreateProduct {
  constructor(private productRepository: ProductRepository) {}

  async execute(request: CreateProductRequest): Promise<CreateProductResponse> {
    const product = Product.create({
      name: request.name,
      description: request.description,
      price: request.price,
      category: request.category,
      stock: request.stock
    });

    const savedProduct = await this.productRepository.save(product);

    return {
      product: savedProduct
    };
  }
}
