import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';
import { CreateUserRequest } from '../models/create-user.model';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/users`;

  findTechnicians(): Observable<User[]> {
    return this.http.get<User[]>(
      `${this.apiUrl}/technicians`,
    );
  }

  createUser(
    request: CreateUserRequest,
  ): Observable<User> {
    return this.http.post<User>(
      this.apiUrl,
      request,
    );
  }
}