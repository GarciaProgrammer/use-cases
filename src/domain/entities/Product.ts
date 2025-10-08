import { v4 as uuidv4 } from 'uuid';

export interface ProductProps {
  id?: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Product {
  private constructor(
    private props: ProductProps
  ) {
    this.props.id = props.id || uuidv4();
    this.props.createdAt = props.createdAt || new Date();
    this.props.updatedAt = props.updatedAt || new Date();
    
    this.validate();
  }

  static create(props: Omit<ProductProps, 'id' | 'createdAt' | 'updatedAt'>): Product {
    return new Product(props);
  }

  static restore(props: ProductProps): Product {
    return new Product(props);
  }

  private validate(): void {
    if (!this.props.name || this.props.name.trim().length === 0) {
      throw new Error('Product name is required');
    }

    if (this.props.name.length > 100) {
      throw new Error('Product name must be less than 100 characters');
    }

    if (!this.props.description || this.props.description.trim().length === 0) {
      throw new Error('Product description is required');
    }

    if (this.props.description.length > 500) {
      throw new Error('Product description must be less than 500 characters');
    }

    if (this.props.price <= 0) {
      throw new Error('Product price must be greater than 0');
    }

    if (!this.props.category || this.props.category.trim().length === 0) {
      throw new Error('Product category is required');
    }

    if (this.props.stock < 0) {
      throw new Error('Product stock cannot be negative');
    }
  }

  get id(): string {
    return this.props.id!;
  }

  get name(): string {
    return this.props.name;
  }

  get description(): string {
    return this.props.description;
  }

  get price(): number {
    return this.props.price;
  }

  get category(): string {
    return this.props.category;
  }

  get stock(): number {
    return this.props.stock;
  }

  get createdAt(): Date {
    return this.props.createdAt!;
  }

  get updatedAt(): Date {
    return this.props.updatedAt!;
  }

  updateName(name: string): void {
    this.props.name = name;
    this.props.updatedAt = new Date();
    this.validate();
  }

  updateDescription(description: string): void {
    this.props.description = description;
    this.props.updatedAt = new Date();
    this.validate();
  }

  updatePrice(price: number): void {
    this.props.price = price;
    this.props.updatedAt = new Date();
    this.validate();
  }

  updateCategory(category: string): void {
    this.props.category = category;
    this.props.updatedAt = new Date();
    this.validate();
  }

  updateStock(stock: number): void {
    this.props.stock = stock;
    this.props.updatedAt = new Date();
    this.validate();
  }

  toJSON(): ProductProps {
    return {
      id: this.props.id,
      name: this.props.name,
      description: this.props.description,
      price: this.props.price,
      category: this.props.category,
      stock: this.props.stock,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt
    };
  }
}
