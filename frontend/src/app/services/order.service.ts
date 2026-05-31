// src/app/services/order.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Order } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private apiUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  getMyOrders()           { return this.http.get<Order[]>(`${this.apiUrl}/my`); }
  getAllOrders()           { return this.http.get<Order[]>(this.apiUrl); }
  placeOrder(o: Partial<Order>) { return this.http.post<Order>(this.apiUrl, o); }
  updateStatus(id: string, status: string) {
    return this.http.patch(`${this.apiUrl}/${id}/status`, { status });
  }
}
