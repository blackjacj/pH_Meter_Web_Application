import { Component, OnInit } from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {MatButtonModule} from '@angular/material/button';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatMenuModule} from '@angular/material/menu';
import { RouterLink } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment'

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [MatIconModule, MatButtonModule, MatToolbarModule, MatMenuModule, RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit{

  isLoggedIn: boolean = false;
  private authS = inject(AuthService);
  email: string | null = null;


  ngOnInit() {
    this.authS.email$.subscribe((name) => this.email = name);
  }

  private router = inject(Router);
  private http = inject(HttpClient);

logout() {
  this.http.post(`${environment.apiUrl}/logout`, {}).subscribe({
    complete: () => this.finishLogout(),
    error: () => this.finishLogout()
  });
}

finishLogout() {
  localStorage.removeItem('token');
  this.authS.logout();
  this.router.navigate(['/login']);
}

}
