export enum JobStatus {
  Applied = "Applied",
  InterviewScheduled = "Interview Scheduled",
  InterviewCompleted = "Interview Completed",
  OfferReceived = "Offer Received",
  Rejected = "Rejected",
  Withdrawn = "Withdrawn",
}

export interface Job {
  id: number;
  title: string;
  company: string;
  applicationDate: string;
  status: JobStatus;
  source: string;
  tags: string[];
  notes: string;
  interviewDates: string[];
  createdAt: string;
  updatedAt: string;
}
