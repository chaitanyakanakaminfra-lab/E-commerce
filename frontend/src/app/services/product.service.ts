// src/app/services/product.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) {}

  getAll()             { return this.http.get<Product[]>(this.apiUrl); }
  getById(id: string)  { return this.http.get<Product>(`${this.apiUrl}/${id}`); }
  create(p: Product)   { return this.http.post<Product>(this.apiUrl, p); }
  update(id: string, p: Partial<Product>) { return this.http.put<Product>(`${this.apiUrl}/${id}`, p); }
  delete(id: string)   { return this.http.delete(`${this.apiUrl}/${id}`); }
}
