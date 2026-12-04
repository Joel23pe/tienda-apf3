import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CategoriaService } from '../../core/services/categoria.service';
import { AlertaComponent } from '../../shared/alerta/alerta.component';

@Component({
  selector: 'app-categoria-form',
  imports: [ReactiveFormsModule, RouterLink, AlertaComponent],
  templateUrl: './categoria-form.component.html',
  styleUrl: './categoria-form.component.scss'
})
export class CategoriaFormComponent {
  private fb = inject(FormBuilder);
  private service = inject(CategoriaService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  id = Number(this.route.snapshot.paramMap.get('id')) || null;
  error = signal('');
  guardando = signal(false);

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]]
  });

  constructor() {
    if (this.id) {
      this.service.obtener(this.id).subscribe({
        next: (c) => this.form.patchValue({ nombre: c.nombre }),
        error: (e: Error) => this.error.set(e.message)
      });
    }
  }

  get nombreInvalido() {
    const c = this.form.controls.nombre;
    return c.invalid && (c.touched || c.dirty);
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.error.set('');
    const datos = this.form.getRawValue();
    const peticion = this.id ? this.service.actualizar(this.id, datos) : this.service.crear(datos);
    peticion.subscribe({
      next: () => this.router.navigate(['/categorias']),
      error: (e: Error) => {
        this.error.set(e.message);
        this.guardando.set(false);
      }
    });
  }
}