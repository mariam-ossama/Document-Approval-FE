import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Breadcrumb } from '../breadcrumb/breadcrumb';
import { Sidebar } from '../sidebar/sidebar';
import { Header } from '../header/header';

@Component({
  imports: [RouterOutlet, Breadcrumb, Sidebar, Header],
  selector: 'app-main-layout',
  styleUrl: './main-layout.css',
  templateUrl: './main-layout.html',
})
export class MainLayout {
  readonly sidebarOpen = signal(false);
}
