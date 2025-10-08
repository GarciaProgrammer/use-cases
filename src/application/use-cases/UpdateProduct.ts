import { Product } from '../../domain/entities/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';

export interface UpdateProductRequest {
  id: string;
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  stock?: number;
}

export interface UpdateProductResponse {
  product: Product;
}

export class UpdateProduct {
  constructor(private productRepository: ProductRepository) {}

  async execute(request: UpdateProductRequest): Promise<UpdateProductResponse> {
    const existingProduct = await this.productRepository.findById(request.id);

    if (!existingProduct) {
      throw new Error('Product not found');
    }

    // Create a copy of the product to validate before applying changes
    const productToUpdate = Product.restore(existingProduct.toJSON());

    // Update only provided fields
    if (request.name !== undefined) {
      productToUpdate.updateName(request.name);
    }

    if (request.description !== undefined) {
      productToUpdate.updateDescription(request.description);
    }

    if (request.price !== undefined) {
      productToUpdate.updatePrice(request.price);
    }

    if (request.category !== undefined) {
      productToUpdate.updateCategory(request.category);
    }

    if (request.stock !== undefined) {
      productToUpdate.updateStock(request.stock);
    }

    const updatedProduct = await this.productRepository.update(productToUpdate);

    return {
      product: updatedProduct
    };
  }
}
