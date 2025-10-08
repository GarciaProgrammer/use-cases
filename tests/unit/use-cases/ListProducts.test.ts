import { ListProducts } from '../../../src/application/use-cases/ListProducts';
import { InMemoryProductRepository } from '../../../src/infrastructure/repositories/InMemoryProductRepository';
import { Product } from '../../../src/domain/entities/Product';

describe('ListProducts', () => {
  let listProducts: ListProducts;
  let productRepository: InMemoryProductRepository;

  beforeEach(() => {
    productRepository = new InMemoryProductRepository();
    listProducts = new ListProducts(productRepository);
  });

  afterEach(() => {
    productRepository.clear();
  });

  it('should list all products', async () => {
    // Create multiple products
    const product1 = Product.create({
      name: 'Product 1',
      description: 'First product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    const product2 = Product.create({
      name: 'Product 2',
      description: 'Second product',
      price: 149.99,
      category: 'Clothing',
      stock: 5
    });

    await productRepository.save(product1);
    await productRepository.save(product2);

    const response = await listProducts.execute();

    expect(response.products).toHaveLength(2);
    expect(response.products).toContainEqual(expect.objectContaining({ name: 'Product 1' }));
    expect(response.products).toContainEqual(expect.objectContaining({ name: 'Product 2' }));
  });

  it('should return empty array when no products exist', async () => {
    const response = await listProducts.execute();

    expect(response.products).toHaveLength(0);
  });

  it('should filter products by category', async () => {
    // Create products with different categories
    const electronicsProduct = Product.create({
      name: 'Electronics Product',
      description: 'An electronics product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    const clothingProduct = Product.create({
      name: 'Clothing Product',
      description: 'A clothing product',
      price: 49.99,
      category: 'Clothing',
      stock: 5
    });

    await productRepository.save(electronicsProduct);
    await productRepository.save(clothingProduct);

    const request = { category: 'Electronics' };
    const response = await listProducts.execute(request);

    expect(response.products).toHaveLength(1);
    expect(response.products[0].category).toBe('Electronics');
    expect(response.products[0].name).toBe('Electronics Product');
  });

  it('should return empty array when filtering by non-existent category', async () => {
    const product = Product.create({
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      category: 'Electronics',
      stock: 10
    });

    await productRepository.save(product);

    const request = { category: 'NonExistent' };
    const response = await listProducts.execute(request);

    expect(response.products).toHaveLength(0);
  });
});
