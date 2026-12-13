import { RouterLink } from '@angular/router';
import { Component } from '@angular/core';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {}
