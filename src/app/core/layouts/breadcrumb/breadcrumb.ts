import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Icon } from '../../../shared/components/icon/icon';

@Component({
  imports: [Icon],
  selector: 'app-breadcrumb',
  styleUrl: './breadcrumb.css',
  templateUrl: './breadcrumb.html',
})
export class Breadcrumb {
  readonly auth = inject(AuthService);
}
