import { UpdateProduct } from '../../../src/application/use-cases/UpdateProduct';
import { InMemoryProductRepository } from '../../../src/infrastructure/repositories/InMemoryProductRepository';
import { Product } from '../../../src/domain/entities/Product';

describe('UpdateProduct', () => {
  let updateProduct: UpdateProduct;
  let productRepository: InMemoryProductRepository;

  beforeEach(() => {
    productRepository = new InMemoryProductRepository();
    updateProduct = new UpdateProduct(productRepository);
  });

  afterEach(() => {
    productRepository.clear();
  });

  it('should update product name', async () => {
    const product = Product.create({
      name: 'Original Name',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);
    
    // Wait a bit to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));

    const request = {
      id: product.id,
      name: 'Updated Name'
    };

    const response = await updateProduct.execute(request);

    expect(response.product.name).toBe('Updated Name');
    expect(response.product.description).toBe('A test product');
    expect(response.product.price).toBe(99.99);
    expect(response.product.updatedAt.getTime()).toBeGreaterThan(product.updatedAt.getTime());
  });

  it('should update product description', async () => {
    const product = Product.create({
      name: 'Test Product',
      description: 'Original description',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = {
      id: product.id,
      description: 'Updated description'
    };

    const response = await updateProduct.execute(request);

    expect(response.product.description).toBe('Updated description');
    expect(response.product.name).toBe('Test Product');
  });

  it('should update product price', async () => {
    const product = Product.create({
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = {
      id: product.id,
      price: 149.99
    };

    const response = await updateProduct.execute(request);

    expect(response.product.price).toBe(149.99);
  });

  it('should update product category', async () => {
    const product = Product.create({
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = {
      id: product.id,
      category: 'Clothing'
    };

    const response = await updateProduct.execute(request);

    expect(response.product.category).toBe('Clothing');
  });

  it('should update product stock', async () => {
    const product = Product.create({
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = {
      id: product.id,
      stock: 20
    };

    const response = await updateProduct.execute(request);

    expect(response.product.stock).toBe(20);
  });

  it('should update multiple fields at once', async () => {
    const product = Product.create({
      name: 'Original Name',
      description: 'Original description',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = {
      id: product.id,
      name: 'Updated Name',
      description: 'Updated description',
      price: 149.99,
      category: 'Clothing',
      stock: 20
    };

    const response = await updateProduct.execute(request);

    expect(response.product.name).toBe('Updated Name');
    expect(response.product.description).toBe('Updated description');
    expect(response.product.price).toBe(149.99);
    expect(response.product.category).toBe('Clothing');
    expect(response.product.stock).toBe(20);
  });

  it('should throw error when product is not found', async () => {
    const request = {
      id: 'non-existent-id',
      name: 'Updated Name'
    };

    await expect(updateProduct.execute(request)).rejects.toThrow('Product not found');
  });

  it('should throw error when updating with invalid name', async () => {
    const product = Product.create({
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = {
      id: product.id,
      name: ''
    };

    await expect(updateProduct.execute(request)).rejects.toThrow('Product name is required');
  });

  it('should throw error when updating with invalid price', async () => {
    const product = Product.create({
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = {
      id: product.id,
      price: -10
    };

    await expect(updateProduct.execute(request)).rejects.toThrow('Product price must be greater than 0');
  });

  it('should throw error when updating with negative stock', async () => {
    const product = Product.create({
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = {
      id: product.id,
      stock: -5
    };

    await expect(updateProduct.execute(request)).rejects.toThrow('Product stock cannot be negative');
  });
});
