import {type Job,JobStatus } from "../types/jobTypes";

export const sampleJobs: Job[] = [
  {
    id: "1",
    title: "Frontend Developer",
    company: "TechNova",
    applicationDate: "2026-01-03",
    status: JobStatus.Applied,
    source: "LinkedIn",
    tags: ["frontend", "remote"],
    notes: "Waiting for HR reply.",
    interviewDates: [],
    createdAt: "2026-01-03",
    updatedAt: "2026-01-03"
  },
  {
    id: "2",
    title: "Backend Engineer",
    company: "CodeWorks",
    applicationDate: "2025-12-28",
    status: JobStatus.InterviewScheduled,
    source: "Manual",
    tags: ["backend", "onsite"],
    notes: "Interview scheduled for Jan 10.",
    interviewDates: ["2026-01-10"],
    createdAt: "2025-12-28",
    updatedAt: "2026-01-04"
  },
  {
    id: "3",
    title: "Frontend Developer",
    company: "TechNova",
    applicationDate: "2026-01-03",
    status: JobStatus.Applied,
    source: "LinkedIn",
    tags: ["frontend", "remote"],
    notes: "Waiting for HR reply.",
    interviewDates: [],
    createdAt: "2026-01-03",
    updatedAt: "2026-01-03"
  },
  {
    id: "4",
    title: "Backend Engineer",
    company: "CodeWorks",
    applicationDate: "2025-12-28",
    status: JobStatus.InterviewScheduled,
    source: "Manual",
    tags: ["backend", "onsite"],
    notes: "Interview scheduled for Jan 10.",
    interviewDates: ["2026-01-10"],
    createdAt: "2025-12-28",
    updatedAt: "2026-01-04"
  }
]
