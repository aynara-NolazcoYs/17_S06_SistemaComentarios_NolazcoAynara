import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ApiService } from '../services/api.service';
import { Comentario } from '../models/comentario.model';

@Component({
  selector: 'app-comentarios',
  templateUrl: './comentarios.component.html',
  styleUrl: './comentarios.component.css',
  standalone: false
})
export class ComentariosComponent implements OnInit, OnDestroy {

  comentarios: Comentario[] = [];
  
  nuevoComentario: Comentario = {
    name: '',
    email: '',
    body: '',
    fecha: ''
  };

  mensaje = '';
  isLoading = false;
  errorMensaje = '';

  private destroy$ = new Subject<void>();

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.obtenerComentarios();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  obtenerComentarios(): void {
    this.isLoading = true;
    this.errorMensaje = '';

    this.api.getComentarios()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Comentario[]) => {
          this.comentarios = data.slice(0, 10);
          this.isLoading = false;
        },
        error: (error) => {
          this.errorMensaje = 'Error al cargar comentarios';
          console.error(error);
          this.isLoading = false;
        }
      });
  }

  enviarComentario(): void {
    if (!this.validarFormulario()) {
      return;
    }

    this.isLoading = true;
    this.errorMensaje = '';

    this.nuevoComentario.fecha = new Date().toLocaleString();

    this.api.agregarComentario(this.nuevoComentario)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.mensaje = 'Comentario enviado correctamente';
          // Obtener el ID más alto y asignarle uno nuevo al comentario
          const maxId = this.comentarios.length > 0 
            ? Math.max(...this.comentarios.map(c => c.id || 0))
            : 0;
          
          const nuevoComentarioConId: Comentario = {
            ...this.nuevoComentario,
            id: maxId + 1
          };
          
          this.comentarios.unshift(nuevoComentarioConId);
          this.resetFormulario();
          this.isLoading = false;
          this.limpiarMensajeDespuesDeDelay();
        },
        error: (error) => {
          this.errorMensaje = 'Error al enviar el comentario';
          console.error(error);
          this.isLoading = false;
        }
      });
  }

  private validarFormulario(): boolean {
    const nombre = this.nuevoComentario.name?.trim() || '';
    const email = this.nuevoComentario.email?.trim() || '';
    const comentario = this.nuevoComentario.body?.trim() || '';

    if (!nombre || !email || !comentario) {
      this.errorMensaje = 'Por favor, completa todos los campos';
      return false;
    }

    if (!this.esEmailValido(email)) {
      this.errorMensaje = 'Por favor, ingresa un email válido';
      return false;
    }

    return true;
  }

  private esEmailValido(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private resetFormulario(): void {
    this.nuevoComentario = {
      name: '',
      email: '',
      body: '',
      fecha: ''
    };
  }

  private limpiarMensajeDespuesDeDelay(): void {
    setTimeout(() => {
      this.mensaje = '';
    }, 3000);
  }
}
