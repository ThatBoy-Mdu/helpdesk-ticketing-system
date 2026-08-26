import {
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { User } from '../../../../core/models/user.model';
import { CreateUserRequest } from '../../../../core/models/create-user.model';
import { UserRole } from '../../../../core/models/user-role.enum';
import { UsersService } from '../../../../core/services/users.service';

@Component({
  selector: 'app-technicians-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './technicians.page.html',
  styleUrl: './technicians.page.scss',
})
export class TechniciansPage implements OnInit {
  private readonly usersService = inject(UsersService);

  readonly technicians = signal<User[]>([]);
  readonly isLoading = signal(true);
  readonly isCreating = signal(false);

  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  firstName = '';
  lastName = '';
  email = '';
  password = '';
  department = '';

  ngOnInit(): void {
    this.loadTechnicians();
  }

  loadTechnicians(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.usersService.findTechnicians().subscribe({
      next: (technicians: User[]) => {
        this.technicians.set(technicians);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set(
          'Failed to load technicians.',
        );
        this.isLoading.set(false);
      },
    });
  }

  createTechnician(): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const request: CreateUserRequest = {
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      email: this.email.trim(),
      password: this.password,
      role: UserRole.TECHNICIAN,
      department:
        this.department.trim() || undefined,
    };

    this.isCreating.set(true);

    this.usersService.createUser(request).subscribe({
      next: (technician: User) => {
        this.technicians.update(
          (technicians) => [
            technician,
            ...technicians,
          ],
        );

        this.successMessage.set(
          'Technician created successfully.',
        );

        this.resetForm();
        this.isCreating.set(false);
      },
      error: (error) => {
        this.errorMessage.set(
          error?.error?.message ??
            'Failed to create technician.',
        );

        this.isCreating.set(false);
      },
    });
  }

  private resetForm(): void {
    this.firstName = '';
    this.lastName = '';
    this.email = '';
    this.password = '';
    this.department = '';
  }
}