import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone:false
})
export class HomePage implements OnInit {
  user: any;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController
  ) {}

  async ngOnInit() {
    this.user = this.authService.getCurrentUser();
    if (!this.user) {
      const isAuthenticated = await this.authService.isAuthenticated();
      if (!isAuthenticated) {
        this.router.navigate(['/login']);
      }
    }
  }

  async logout() {
    const toast = await this.toastController.create({
      message: 'Cerrando sesión...',
      duration: 1500
    });
    await toast.present();
    await this.authService.logout();
  }
}