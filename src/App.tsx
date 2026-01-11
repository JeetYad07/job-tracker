import { useState, useEffect, useMemo } from "react";
import JobTable from "./components/JobTable/JobTable";
import JobForm from "./components/JobForm/JobForm";
import FilterBar, { type FilterState } from "./components/FilterBar/FilterBar";
import { sampleJobs } from "./data/sampleJobs";
import { type Job } from "./types/jobTypes";
import { saveJobsToStorage, loadJobsFromStorage } from "./utils/storageUtils";
import { Button, Box } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

function App() {
  // Manage jobs state at the App level so both JobTable and JobForm can access it
  const [jobs, setJobs] = useState<Job[]>(() => {
    const stored = loadJobsFromStorage();
    return stored.length > 0 ? stored : sampleJobs;
  });

  const [showJobForm, setShowJobForm] = useState(false);

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    status: "all",
    source: "all",
    tags: [],
  });

  // Save to localStorage whenever jobs change
  useEffect(() => {
    if (jobs.length > 0 || loadJobsFromStorage().length > 0) {
      saveJobsToStorage(jobs);
    }
  }, [jobs]);

  const handleAddJob = (newJob: Job) => {
    setJobs((prev) => [...prev, newJob]);
  };

  // Extract unique tags and sources from jobs
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    jobs.forEach((job) => {
      job.tags.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [jobs]);

  const availableSources = useMemo(() => {
    const sourceSet = new Set<string>();
    jobs.forEach((job) => {
      if (job.source && job.source.trim()) {
        sourceSet.add(job.source);
      }
    });
    return Array.from(sourceSet).sort();
  }, [jobs]);

  // Filter jobs based on filter state
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Search filter (title or company)
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesSearch =
          job.title.toLowerCase().includes(searchLower) ||
          job.company.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Status filter
      if (filters.status !== "all" && job.status !== filters.status) {
        return false;
      }

      // Source filter
      if (filters.source !== "all" && job.source !== filters.source) {
        return false;
      }

      // Tags filter (job must have ALL selected tags)
      if (filters.tags.length > 0) {
        const hasAllTags = filters.tags.every((tag) => job.tags.includes(tag));
        if (!hasAllTags) return false;
      }

      return true;
    });
  }, [jobs, filters]);

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <h1>Job Tracker</h1>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setShowJobForm(true)}
          sx={{ mb: 2 }}
        >
          Add New Job
        </Button>
      </Box>

      <FilterBar
        filters={filters}
        onFilterChange={setFilters}
        availableTags={availableTags}
        availableSources={availableSources}
      />
      
      <JobTable jobs={filteredJobs} setJobs={setJobs} />
      
      <JobForm
        open={showJobForm}
        onClose={() => setShowJobForm(false)}
        onSubmit={handleAddJob}
      />
    </Box>
  );
}

export default App;
