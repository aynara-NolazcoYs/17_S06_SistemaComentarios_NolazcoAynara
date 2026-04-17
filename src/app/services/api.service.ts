import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Comentario } from '../models/comentario.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private readonly API_URL = 'https://jsonplaceholder.typicode.com/comments';

  constructor(private http: HttpClient) {}

  getComentarios(): Observable<Comentario[]> {
    return this.http.get<Comentario[]>(this.API_URL);
  }

  agregarComentario(comentario: Comentario): Observable<Comentario> {
    return this.http.post<Comentario>(this.API_URL, comentario);
  }
}