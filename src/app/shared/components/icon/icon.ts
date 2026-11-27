import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-icon',
  styleUrl: './icon.css',
  templateUrl: './icon.html',
})
export class Icon {
    readonly name = input.required<string>();
  readonly size = input(20);
  readonly filled = input(false);

}
