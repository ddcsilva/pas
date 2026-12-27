import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideCircleQuestionMark, LucideX } from '@lucide/angular';

@Component({
  selector: 'app-top-nav',
  imports: [RouterLink, LucideCircleQuestionMark, LucideX],
  templateUrl: './top-nav.component.html',
  styleUrl: './top-nav.component.scss',
})
export class TopNavComponent {}
