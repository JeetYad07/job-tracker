import { type Job } from "../types/jobTypes";

const STORAGE_KEY = "job-tracker-jobs";

/**
 * Saves jobs to localStorage
 * @param jobs - Array of jobs to save
 */
export const saveJobsToStorage = (jobs: Job[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
  } catch (error) {
    console.error("Error saving jobs to localStorage:", error);
    throw new Error("Failed to save jobs. LocalStorage may be full or unavailable.");
  }
};

/**
 * Loads jobs from localStorage
 * @returns Array of jobs, or empty array if none found
 */
export const loadJobsFromStorage = (): Job[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }
    const jobs = JSON.parse(stored) as Job[];
    // Validate that we got an array
    if (!Array.isArray(jobs)) {
      console.warn("Invalid data in localStorage, returning empty array");
      return [];
    }
    return jobs;
  } catch (error) {
    console.error("Error loading jobs from localStorage:", error);
    return [];
  }
};

/**
 * Clears all jobs from localStorage
 */
export const clearJobsFromStorage = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing jobs from localStorage:", error);
  }
};
