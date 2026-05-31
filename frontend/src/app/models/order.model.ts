// src/app/models/order.model.ts
export interface OrderItem {
  product: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id?: string;
  user?: string;
  items: OrderItem[];
  totalPrice: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  address: string;
  createdAt?: string;
}
