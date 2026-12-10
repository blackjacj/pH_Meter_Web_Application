import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  message = '';
  error = '';
  loading = false;

  onSubmit() {
    if (this.form.invalid) return;
    this.message = '';
    this.error = '';
    this.loading = true;

    this.http.post<any>(`${environment.apiUrl}/forgot-password`, this.form.value).subscribe({
      next: (res) => {
        this.message = res.message;
        this.loading = false;
      },
      error: () => {
        this.error = 'Something went wrong. Please try again.';
        this.loading = false;
      }
    });
  }
}
