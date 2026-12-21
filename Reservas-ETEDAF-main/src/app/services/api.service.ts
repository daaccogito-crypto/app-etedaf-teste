import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { Sala } from '../models/sala.model';
import {
  CreateEquipmentReservationPayload,
  Equipment,
  EquipmentReservation,
  EquipmentType,
} from '../models/equipment.model';
import { CreateReservationPayload, Reservation } from '../models/reservation.model';
import { PublicTeacher } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private apiUrl = environment.apiUrl;
  private professoresCache$: Observable<{ data: PublicTeacher[] }> | null = null;

  constructor(private http: HttpClient) {}

  getSalas(onlyActive = false): Observable<Sala[]> {
    const params = onlyActive ? new HttpParams().set('onlyActive', 'true') : undefined;
    return this.http.get<Sala[]>(`${this.apiUrl}/salas`, { params, withCredentials: true });
  }

  createSala(name: string, description?: string | null): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/salas`,
      { name, description: description || null, active: 1 },
      { withCredentials: true }
    );
  }

  updateSala(
    id: number,
    data: { name: string; active?: number; description?: string | null }
  ): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/salas/${id}`, data, {
      withCredentials: true,
    });
  }

  deleteSala(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/salas/${id}`, {
      withCredentials: true,
    });
  }

  createReservation(reservationData: CreateReservationPayload): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/class_reservations`,
      reservationData,
      { withCredentials: true }
    );
  }

  getReservations(filters?: {
    month?: string;
    from?: string;
    to?: string;
    mine?: boolean;
  }): Observable<Reservation[]> {
    let params = new HttpParams();
    if (filters?.month) {
      params = params.set('month', filters.month);
    }
    if (filters?.from) {
      params = params.set('from', filters.from);
    }
    if (filters?.to) {
      params = params.set('to', filters.to);
    }
    if (filters?.mine) {
      params = params.set('mine', 'true');
    }

    return this.http.get<Reservation[]>(`${this.apiUrl}/class_reservations`, {
      params,
      withCredentials: true,
    });
  }

  getMyReservations(): Observable<Reservation[]> {
    return this.getReservations({ mine: true });
  }

  getReservationsByDate(date: string, classId: number): Observable<Reservation[]> {
    const params = new HttpParams().set('date', date).set('classId', String(classId));
    return this.http.get<Reservation[]>(`${this.apiUrl}/class_reservations`, {
      params,
      withCredentials: true,
    });
  }

  updateReservation(id: number, data: { time: string }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/class_reservations/${id}`, data, {
      withCredentials: true,
    });
  }

  deleteReservation(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/class_reservations/${id}`, {
      withCredentials: true,
    });
  }

  getEquipments(onlyActive = false, type?: EquipmentType): Observable<Equipment[]> {
    let params = new HttpParams();
    if (onlyActive) {
      params = params.set('onlyActive', 'true');
    }
    if (type) {
      params = params.set('type', type);
    }
    return this.http.get<Equipment[]>(`${this.apiUrl}/equipments`, {
      params,
      withCredentials: true,
    });
  }

  createEquipment(data: {
    code: string;
    name: string;
    type: EquipmentType;
    active?: number;
    description?: string | null;
  }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/equipments`, data, {
      withCredentials: true,
    });
  }

  updateEquipment(
    id: number,
    data: {
      code: string;
      name: string;
      type: EquipmentType;
      active?: number;
      description?: string | null;
    }
  ): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/equipments/${id}`, data, {
      withCredentials: true,
    });
  }

  deleteEquipment(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/equipments/${id}`, {
      withCredentials: true,
    });
  }

  getEquipmentReservations(filters?: {
    date?: string;
    month?: string;
    from?: string;
    to?: string;
    mine?: boolean;
  }): Observable<EquipmentReservation[]> {
    let params = new HttpParams();
    if (filters?.date) {
      params = params.set('date', filters.date);
    }
    if (filters?.month) {
      params = params.set('month', filters.month);
    }
    if (filters?.from) {
      params = params.set('from', filters.from);
    }
    if (filters?.to) {
      params = params.set('to', filters.to);
    }
    if (filters?.mine) {
      params = params.set('mine', 'true');
    }

    return this.http.get<EquipmentReservation[]>(`${this.apiUrl}/equipment_reservations`, {
      params,
      withCredentials: true,
    });
  }

  getMyEquipmentReservations(): Observable<EquipmentReservation[]> {
    return this.getEquipmentReservations({ mine: true });
  }

  createEquipmentReservation(
    payload: CreateEquipmentReservationPayload
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/equipment_reservations`, payload, {
      withCredentials: true,
    });
  }

  updateEquipmentReservation(id: number, data: { time: string }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/equipment_reservations/${id}`, data, {
      withCredentials: true,
    });
  }

  deleteEquipmentReservation(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/equipment_reservations/${id}`, {
      withCredentials: true,
    });
  }

  getProfessores(forceRefresh = false): Observable<{ data: PublicTeacher[] }> {
    if (!this.professoresCache$ || forceRefresh) {
      this.professoresCache$ = this.http
        .get<{ data: PublicTeacher[] }>(`${this.apiUrl}/users/approved-teachers`, {
          withCredentials: true,
        })
        .pipe(shareReplay(1));
    }

    return this.professoresCache$;
  }
}
