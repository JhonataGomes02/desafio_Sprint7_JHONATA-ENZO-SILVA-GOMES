import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api/api.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common'; 

@Component({
  selector: 'app-login',
  standalone: true, 
  imports: [
    CommonModule, 
    ReactiveFormsModule 
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  
  loginForm: FormGroup; 
  loginError: string | null = null;
  isLoading: boolean = false; 

  passwordVisible: boolean = false;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private fb: FormBuilder 
  ) {
    this.loginForm = this.fb.group({
      nome: ['admin', Validators.required], 
      senha: ['123456', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true; 
    this.loginError = null;
    const { nome, senha } = this.loginForm.value;

    this.apiService.login({ nome: nome, senha: senha }).subscribe({
      next: (user) => {
        localStorage.setItem('user', JSON.stringify(user));
        this.router.navigate(['/home']);
        this.isLoading = false;
      },
      error: (err) => {
        this.loginError = err.error?.message || 'Falha na comunicação!';
        this.isLoading = false; 
      }
    });
  }

  fillDemoCredentials(): void {
    this.loginForm.patchValue({
      nome: 'admin',
      senha: '123456'
    });
  }

  togglePasswordVisibility(): void {
    this.passwordVisible = !this.passwordVisible;
  }
}