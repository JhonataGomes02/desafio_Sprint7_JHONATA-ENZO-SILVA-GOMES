import { Component, OnInit, HostListener, ElementRef } from '@angular/core'; 
import { Router, RouterLink } from '@angular/router';
import { User } from '../../core/models/user.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit { 
  
  user: User | null = null; 
  isMenuOpen: boolean = false; 

  constructor(
    private router: Router,
    private eRef: ElementRef 
  ) { }

  ngOnInit(): void {
    const userString = localStorage.getItem('user');
    if (userString) {
      this.user = JSON.parse(userString);
    }
  }

  toggleMenu(event: Event): void {
    event.stopPropagation(); 
    this.isMenuOpen = !this.isMenuOpen;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.isMenuOpen = false;
    }
  }

  logout(event: Event): void {
    event.preventDefault(); 
    localStorage.removeItem('user'); 
    this.router.navigate(['/login']);
    this.isMenuOpen = false; 
  }
}