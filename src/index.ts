import { CreateProduct } from './application/use-cases/CreateProduct';
import { FindProduct } from './application/use-cases/FindProduct';
import { ListProducts } from './application/use-cases/ListProducts';
import { UpdateProduct } from './application/use-cases/UpdateProduct';
import { InMemoryProductRepository } from './infrastructure/repositories/InMemoryProductRepository';

async function main() {
  // Initialize repository and use cases
  const productRepository = new InMemoryProductRepository();
  const createProduct = new CreateProduct(productRepository);
  const findProduct = new FindProduct(productRepository);
  const listProducts = new ListProducts(productRepository);
  const updateProduct = new UpdateProduct(productRepository);

  console.log('🚀 Product Management System - Clean Architecture Example\n');

  try {
    // Create a product
    console.log('1. Creating a product...');
    const createResponse = await createProduct.execute({
      name: 'MacBook Pro',
      description: 'Apple MacBook Pro 16-inch with M2 chip',
      price: 2499.99,
      category: 'Electronics',
      stock: 5
    });

    console.log('✅ Product created:', createResponse.product.name);
    console.log('   ID:', createResponse.product.id);
    console.log('   Price: $' + createResponse.product.price);
    console.log('   Stock:', createResponse.product.stock);

    // Create another product
    console.log('\n2. Creating another product...');
    const createResponse2 = await createProduct.execute({
      name: 'iPhone 15',
      description: 'Apple iPhone 15 with A17 Pro chip',
      price: 999.99,
      category: 'Electronics',
      stock: 20
    });

    console.log('✅ Product created:', createResponse2.product.name);

    // Create a product in different category
    console.log('\n3. Creating a product in different category...');
    const createResponse3 = await createProduct.execute({
      name: 'TypeScript Handbook',
      description: 'Complete guide to TypeScript programming',
      price: 49.99,
      category: 'Books',
      stock: 100
    });

    console.log('✅ Product created:', createResponse3.product.name);

    // Find a product
    console.log('\n4. Finding a product by ID...');
    const findResponse = await findProduct.execute({ id: createResponse.product.id });
    
    if (findResponse.product) {
      console.log('✅ Product found:', findResponse.product.name);
      console.log('   Description:', findResponse.product.description);
    } else {
      console.log('❌ Product not found');
    }

    // List all products
    console.log('\n5. Listing all products...');
    const listResponse = await listProducts.execute();
    console.log(`✅ Found ${listResponse.products.length} products:`);
    
    listResponse.products.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.name} - $${product.price} (${product.category})`);
    });

    // List products by category
    console.log('\n6. Listing Electronics products...');
    const electronicsResponse = await listProducts.execute({ category: 'Electronics' });
    console.log(`✅ Found ${electronicsResponse.products.length} Electronics products:`);
    
    electronicsResponse.products.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.name} - $${product.price}`);
    });

    // Update a product
    console.log('\n7. Updating a product...');
    const updateResponse = await updateProduct.execute({
      id: createResponse.product.id,
      name: 'MacBook Pro (Updated)',
      price: 2299.99,
      stock: 3
    });

    console.log('✅ Product updated:', updateResponse.product.name);
    console.log('   New price: $' + updateResponse.product.price);
    console.log('   New stock:', updateResponse.product.stock);

    // Try to find non-existent product
    console.log('\n8. Trying to find non-existent product...');
    const notFoundResponse = await findProduct.execute({ id: 'non-existent-id' });
    
    if (notFoundResponse.product) {
      console.log('❌ Unexpected: Product found');
    } else {
      console.log('✅ Correctly handled: Product not found');
    }

    // Try to update non-existent product
    console.log('\n9. Trying to update non-existent product...');
    try {
      await updateProduct.execute({
        id: 'non-existent-id',
        name: 'This should fail'
      });
      console.log('❌ Unexpected: Update succeeded');
    } catch (error) {
      console.log('✅ Correctly handled: Update failed -', (error as Error).message);
    }

    console.log('\n🎉 All operations completed successfully!');

  } catch (error) {
    console.error('❌ Error:', (error as Error).message);
  }
}

// Run the example
if (require.main === module) {
  main().catch(console.error);
}

export {
  CreateProduct,
  FindProduct,
  ListProducts,
  UpdateProduct,
  InMemoryProductRepository
};
