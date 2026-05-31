// src/app/components/product-list/product-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { OrderService }   from '../../services/order.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  cart: { product: Product; quantity: number }[] = [];
  message = '';

  constructor(
    private productService: ProductService,
    private orderService: OrderService
  ) {}

  ngOnInit() {
    this.productService.getAll().subscribe(data => (this.products = data));
  }

  addToCart(product: Product) {
    const existing = this.cart.find(c => c.product._id === product._id);
    if (existing) existing.quantity++;
    else this.cart.push({ product, quantity: 1 });
    this.message = `${product.name} added to cart!`;
    setTimeout(() => (this.message = ''), 2000);
  }

  placeOrder() {
    if (!this.cart.length) return;
    const items = this.cart.map(c => ({
      product: c.product._id!,
      quantity: c.quantity,
      price: c.product.price,
    }));
    this.orderService.placeOrder({ items, address: '123 Main St, Bangalore' }).subscribe({
      next: () => {
        this.message = '✅ Order placed successfully!';
        this.cart = [];
      },
      error: () => (this.message = '❌ Login required to place order'),
    });
  }

  cartTotal() {
    return this.cart.reduce((s, c) => s + c.product.price * c.quantity, 0);
  }
}
