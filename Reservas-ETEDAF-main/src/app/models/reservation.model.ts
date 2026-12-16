export interface Reservation {
  id: number;
  classId: number;
  date: string;
  time: string;
  teacherId: number;
  subject: string;
  classYear: string;
  objective: string;
  createdAt?: string;
  teacherName?: string | null;
  className?: string | null;
}

export interface CreateReservationPayload {
  classId: number;
  date: string;
  time: string;
  subject: string;
  classYear: string;
  objective: string;
  createdAt?: string;
}
