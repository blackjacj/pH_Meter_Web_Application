import { HttpClient } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, Validators, FormGroup, FormControl } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private http = inject(HttpClient)
  private router = inject(Router)
  private authS = inject(AuthService);

  loginForm: FormGroup = new FormGroup({
    email: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required)
  })

  error = '';
  loading = false;

   onSubmit() {
    if (this.loginForm.invalid) return;

    this.error = '';
    this.loading = true;

    this.http.post<any>(`${environment.apiUrl}/login`, this.loginForm.value).subscribe({
      next: (res) => {
        localStorage.setItem('token', res.access_token);
        localStorage.setItem('email', res.email);
        this.authS.login(res.email);
        this.loading = false;
        this.router.navigate(['/'])
      },
      error: (err) => {
        this.error = err.error?.message || 'Login failed';
        this.loading = false;
      }
    });
  }
}
