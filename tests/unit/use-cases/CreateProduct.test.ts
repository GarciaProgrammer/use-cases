import { CreateProduct } from '../../../src/application/use-cases/CreateProduct';
import { InMemoryProductRepository } from '../../../src/infrastructure/repositories/InMemoryProductRepository';

describe('CreateProduct', () => {
  let createProduct: CreateProduct;
  let productRepository: InMemoryProductRepository;

  beforeEach(() => {
    productRepository = new InMemoryProductRepository();
    createProduct = new CreateProduct(productRepository);
  });

  afterEach(() => {
    productRepository.clear();
  });

  it('should create a product successfully', async () => {
    const request = {
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    };

    const response = await createProduct.execute(request);

    expect(response.product).toBeDefined();
    expect(response.product.name).toBe(request.name);
    expect(response.product.description).toBe(request.description);
    expect(response.product.price).toBe(request.price);
    expect(response.product.category).toBe(request.category);
    expect(response.product.stock).toBe(request.stock);
    expect(response.product.id).toBeDefined();
    expect(response.product.createdAt).toBeDefined();
    expect(response.product.updatedAt).toBeDefined();
  });

  it('should throw error when name is empty', async () => {
    const request = {
      name: '',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    };

    await expect(createProduct.execute(request)).rejects.toThrow('Product name is required');
  });

  it('should throw error when name is too long', async () => {
    const request = {
      name: 'a'.repeat(101),
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    };

    await expect(createProduct.execute(request)).rejects.toThrow('Product name must be less than 100 characters');
  });

  it('should throw error when description is empty', async () => {
    const request = {
      name: 'Test Product',
      description: '',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    };

    await expect(createProduct.execute(request)).rejects.toThrow('Product description is required');
  });

  it('should throw error when price is zero or negative', async () => {
    const request = {
      name: 'Test Product',
      description: 'A test product',
      price: 0,
      category: 'Electronics',
      stock: 10
    };

    await expect(createProduct.execute(request)).rejects.toThrow('Product price must be greater than 0');
  });

  it('should throw error when stock is negative', async () => {
    const request = {
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: -1
    };

    await expect(createProduct.execute(request)).rejects.toThrow('Product stock cannot be negative');
  });

  it('should throw error when category is empty', async () => {
    const request = {
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: '',
      stock: 10
    };

    await expect(createProduct.execute(request)).rejects.toThrow('Product category is required');
  });
});
