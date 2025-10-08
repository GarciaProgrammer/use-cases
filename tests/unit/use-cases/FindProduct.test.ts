import { FindProduct } from '../../../src/application/use-cases/FindProduct';
import { InMemoryProductRepository } from '../../../src/infrastructure/repositories/InMemoryProductRepository';
import { Product } from '../../../src/domain/entities/Product';

describe('FindProduct', () => {
  let findProduct: FindProduct;
  let productRepository: InMemoryProductRepository;

  beforeEach(() => {
    productRepository = new InMemoryProductRepository();
    findProduct = new FindProduct(productRepository);
  });

  afterEach(() => {
    productRepository.clear();
  });

  it('should find a product by id', async () => {
    // Create a product first
    const product = Product.create({
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = { id: product.id };
    const response = await findProduct.execute(request);

    expect(response.product).toBeDefined();
    expect(response.product!.id).toBe(product.id);
    expect(response.product!.name).toBe('Test Product');
  });

  it('should return null when product is not found', async () => {
    const request = { id: 'non-existent-id' };
    const response = await findProduct.execute(request);

    expect(response.product).toBeNull();
  });

  it('should return null when id is empty', async () => {
    const request = { id: '' };
    const response = await findProduct.execute(request);

    expect(response.product).toBeNull();
  });
});
