import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { environment } from '../../environments/environment';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const a = group.get('newPassword')?.value;
  const b = group.get('confirmPassword')?.value;
  return a === b ? null : { mismatch: true };
}


@Component({
  selector: 'app-account',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css'
})
export class AccountComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);
  private authS = inject(AuthService);

  passwordForm = this.fb.nonNullable.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    },
    { validators: passwordsMatch }
  );

  deleteForm = this.fb.nonNullable.group({
    password: ['', Validators.required]
  });

  passwordError = '';
  passwordSuccess = '';
  passwordLoading = false;

  showDelete = false;
  deleteError = '';
  deleteLoading = false;

  changePassword() {
    if (this.passwordForm.invalid) return;
    this.passwordError = '';
    this.passwordSuccess = '';
    this.passwordLoading = true;

    const { currentPassword, newPassword } = this.passwordForm.getRawValue();

    this.http.put<any>(`${environment.apiUrl}/account/password`, {
      current_password: currentPassword,
      new_password: newPassword
    }).subscribe({
      next: (res) => {
        this.passwordSuccess = res.message;
        this.passwordForm.reset();
        this.passwordLoading = false;
      },
      error: (err) => {
        this.passwordError = err.error?.message || 'Could not change your password.';
        this.passwordLoading = false;
      }
    });
  }

  cancelDelete() {
    this.showDelete = false;
    this.deleteError = '';
    this.deleteForm.reset();
  }

  deleteAccount() {
    if (this.deleteForm.invalid) return;
    this.deleteError = '';
    this.deleteLoading = true;

    this.http.delete(`${environment.apiUrl}/account`, {
      body: { password: this.deleteForm.getRawValue().password }
    }).subscribe({
      next: () => {
        localStorage.removeItem('token');
        this.authS.logout();
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.deleteError = err.error?.message || 'Could not delete your account.';
        this.deleteLoading = false;
      }
    });
  }

}
