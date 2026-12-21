export type EquipmentType = 'projector' | 'speaker';

export interface Equipment {
  id: number;
  code: string;
  name: string;
  type: EquipmentType;
  active?: number;
  description?: string | null;
}

export interface EquipmentReservation {
  id: number;
  date: string;
  time: string;
  teacherId: number;
  teacherName?: string | null;
  projectorId: number | null;
  projectorCode?: string | null;
  projectorName?: string | null;
  speakerId: number | null;
  speakerCode?: string | null;
  speakerName?: string | null;
  createdAt?: string | null;
  updated_at?: string | null;
  updated_by?: number | null;
}

export interface CreateEquipmentReservationPayload {
  date: string;
  time: string;
  projectorId?: number | null;
  speakerId?: number | null;
  createdAt?: string;
}
