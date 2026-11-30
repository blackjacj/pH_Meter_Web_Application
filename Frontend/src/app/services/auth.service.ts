import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  email$ = new BehaviorSubject<string | null>(localStorage.getItem('email'));

  login(email: string) {
    localStorage.setItem('email', email);
    this.email$.next(email);
  }

  logout() {
    localStorage.removeItem('email');
    this.email$.next(null);
  }
}
