import { CreateProduct } from '../../src/application/use-cases/CreateProduct';
import { FindProduct } from '../../src/application/use-cases/FindProduct';
import { ListProducts } from '../../src/application/use-cases/ListProducts';
import { UpdateProduct } from '../../src/application/use-cases/UpdateProduct';
import { InMemoryProductRepository } from '../../src/infrastructure/repositories/InMemoryProductRepository';

describe('Product Use Cases Integration Tests', () => {
  let createProduct: CreateProduct;
  let findProduct: FindProduct;
  let listProducts: ListProducts;
  let updateProduct: UpdateProduct;
  let productRepository: InMemoryProductRepository;

  beforeEach(() => {
    productRepository = new InMemoryProductRepository();
    createProduct = new CreateProduct(productRepository);
    findProduct = new FindProduct(productRepository);
    listProducts = new ListProducts(productRepository);
    updateProduct = new UpdateProduct(productRepository);
  });

  afterEach(() => {
    productRepository.clear();
  });

  describe('Complete Product Lifecycle', () => {
    it('should handle complete product lifecycle: create -> find -> update -> list', async () => {
      // 1. Create a product
      const createRequest = {
        name: 'Integration Test Product',
        description: 'A product for integration testing',
        price: 199.99,
        category: 'Electronics',
        stock: 15
      };

      const createResponse = await createProduct.execute(createRequest);
      const createdProduct = createResponse.product;

      expect(createdProduct.name).toBe('Integration Test Product');
      expect(createdProduct.price).toBe(199.99);

      // 2. Find the created product
      const findRequest = { id: createdProduct.id };
      const findResponse = await findProduct.execute(findRequest);

      expect(findResponse.product).toBeDefined();
      expect(findResponse.product!.id).toBe(createdProduct.id);
      expect(findResponse.product!.name).toBe('Integration Test Product');

      // 3. Update the product
      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const updateRequest = {
        id: createdProduct.id,
        name: 'Updated Integration Test Product',
        price: 249.99,
        stock: 20
      };

      const updateResponse = await updateProduct.execute(updateRequest);
      const updatedProduct = updateResponse.product;

      expect(updatedProduct.name).toBe('Updated Integration Test Product');
      expect(updatedProduct.price).toBe(249.99);
      expect(updatedProduct.stock).toBe(20);
      expect(updatedProduct.updatedAt.getTime()).toBeGreaterThan(createdProduct.updatedAt.getTime());

      // 4. List all products
      const listResponse = await listProducts.execute();

      expect(listResponse.products).toHaveLength(1);
      expect(listResponse.products[0].name).toBe('Updated Integration Test Product');
    });

    it('should handle multiple products with different categories', async () => {
      // Create products in different categories
      const electronicsProduct = await createProduct.execute({
        name: 'Smartphone',
        description: 'Latest smartphone',
        price: 999.99,
        category: 'Electronics',
        stock: 5
      });

      const clothingProduct = await createProduct.execute({
        name: 'T-Shirt',
        description: 'Cotton t-shirt',
        price: 29.99,
        category: 'Clothing',
        stock: 50
      });

      const bookProduct = await createProduct.execute({
        name: 'Programming Book',
        description: 'Learn TypeScript',
        price: 49.99,
        category: 'Books',
        stock: 20
      });

      // List all products
      const allProductsResponse = await listProducts.execute();
      expect(allProductsResponse.products).toHaveLength(3);

      // List products by category
      const electronicsResponse = await listProducts.execute({ category: 'Electronics' });
      expect(electronicsResponse.products).toHaveLength(1);
      expect(electronicsResponse.products[0].name).toBe('Smartphone');

      const clothingResponse = await listProducts.execute({ category: 'Clothing' });
      expect(clothingResponse.products).toHaveLength(1);
      expect(clothingResponse.products[0].name).toBe('T-Shirt');

      // Find specific products
      const smartphoneResponse = await findProduct.execute({ id: electronicsProduct.product.id });
      expect(smartphoneResponse.product!.name).toBe('Smartphone');

      const tshirtResponse = await findProduct.execute({ id: clothingProduct.product.id });
      expect(tshirtResponse.product!.name).toBe('T-Shirt');
    });

    it('should handle product updates with validation', async () => {
      // Create a product
      const createResponse = await createProduct.execute({
        name: 'Test Product',
        description: 'Original description',
        price: 100.00,
        category: 'Test',
        stock: 10
      });

      const product = createResponse.product;

      // Update with valid data
      const validUpdateResponse = await updateProduct.execute({
        id: product.id,
        name: 'Updated Test Product',
        description: 'Updated description',
        price: 150.00,
        stock: 15
      });

      expect(validUpdateResponse.product.name).toBe('Updated Test Product');
      expect(validUpdateResponse.product.price).toBe(150.00);
      expect(validUpdateResponse.product.stock).toBe(15);

      // Try to update with invalid data (should throw error)
      await expect(updateProduct.execute({
        id: product.id,
        price: -50.00
      })).rejects.toThrow('Product price must be greater than 0');

      // Verify product wasn't changed by invalid update
      const findResponse = await findProduct.execute({ id: product.id });
      expect(findResponse.product!.price).toBe(150.00);
    });

    it('should handle non-existent product operations', async () => {
      const nonExistentId = 'non-existent-id';

      // Try to find non-existent product
      const findResponse = await findProduct.execute({ id: nonExistentId });
      expect(findResponse.product).toBeNull();

      // Try to update non-existent product
      await expect(updateProduct.execute({
        id: nonExistentId,
        name: 'Updated Name'
      })).rejects.toThrow('Product not found');

      // List should return empty array
      const listResponse = await listProducts.execute();
      expect(listResponse.products).toHaveLength(0);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle concurrent operations', async () => {
      // Create multiple products concurrently
      const createPromises = Array.from({ length: 5 }, (_, index) =>
        createProduct.execute({
          name: `Product ${index + 1}`,
          description: `Description ${index + 1}`,
          price: (index + 1) * 10,
          category: 'Test',
          stock: index + 1
        })
      );

      const results = await Promise.all(createPromises);

      expect(results).toHaveLength(5);
      expect(results.every(result => result.product.id)).toBeTruthy();

      // List all products
      const listResponse = await listProducts.execute();
      expect(listResponse.products).toHaveLength(5);
    });

    it('should maintain data consistency during updates', async () => {
      // Create a product
      const createResponse = await createProduct.execute({
        name: 'Consistency Test Product',
        description: 'Testing data consistency',
        price: 100.00,
        category: 'Test',
        stock: 10
      });

      const product = createResponse.product;
      const originalUpdatedAt = product.updatedAt;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      // Update the product
      const updateResponse = await updateProduct.execute({
        id: product.id,
        name: 'Updated Consistency Test Product'
      });

      expect(updateResponse.product.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
      expect(updateResponse.product.name).toBe('Updated Consistency Test Product');
      expect(updateResponse.product.description).toBe('Testing data consistency'); // Should remain unchanged
      expect(updateResponse.product.price).toBe(100.00); // Should remain unchanged
    });
  });
});
