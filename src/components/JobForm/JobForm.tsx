import { useState, type FormEvent } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Chip,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { type Job, JobStatus } from "../../types/jobTypes";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";

interface JobFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (job: Job) => void;
}

const JobForm = ({ open, onClose, onSubmit }: JobFormProps) => {
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    applicationDate: new Date().toISOString().split("T")[0], // Today's date
    status: JobStatus.Applied,
    source: "",
    tags: [] as string[],
    notes: "",
    interviewDates: [] as string[],
  });

  const [tagInput, setTagInput] = useState("");
  const [interviewDateInput, setInterviewDateInput] = useState("");

  const handleChange = (field: string, value: string | JobStatus) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleAddInterviewDate = () => {
    if (interviewDateInput.trim() && !formData.interviewDates.includes(interviewDateInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        interviewDates: [...prev.interviewDates, interviewDateInput.trim()],
      }));
      setInterviewDateInput("");
    }
  };

  const handleRemoveInterviewDate = (dateToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      interviewDates: prev.interviewDates.filter((date) => date !== dateToRemove),
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.title.trim()) {
      return;
    }
    if (!formData.company.trim()) {
      return;
    }

    // Generate ID (simple approach: use timestamp, or we could pass maxId from parent)
    const newJob: Job = {
      id: Date.now(), // Simple ID generation
      title: formData.title.trim(),
      company: formData.company.trim(),
      applicationDate: formData.applicationDate,
      status: formData.status,
      source: formData.source.trim(),
      tags: formData.tags,
      notes: formData.notes.trim(),
      interviewDates: formData.interviewDates,
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
    };

    onSubmit(newJob);

    // Reset form
    setFormData({
      title: "",
      company: "",
      applicationDate: new Date().toISOString().split("T")[0],
      status: JobStatus.Applied,
      source: "",
      tags: [],
      notes: "",
      interviewDates: [],
    });
    setTagInput("");
    setInterviewDateInput("");
    onClose();
  };

  const handleClose = () => {
    // Reset form on close
    setFormData({
      title: "",
      company: "",
      applicationDate: new Date().toISOString().split("T")[0],
      status: JobStatus.Applied,
      source: "",
      tags: [],
      notes: "",
      interviewDates: [],
    });
    setTagInput("");
    setInterviewDateInput("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Add New Job</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
            <TextField
              label="Job Title"
              required
              fullWidth
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
            />
            <TextField
              label="Company"
              required
              fullWidth
              value={formData.company}
              onChange={(e) => handleChange("company", e.target.value)}
            />
            <TextField
              label="Application Date"
              type="date"
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={formData.applicationDate}
              onChange={(e) => handleChange("applicationDate", e.target.value)}
            />
            <TextField
              select
              label="Status"
              required
              fullWidth
              value={formData.status}
              onChange={(e) => handleChange("status", e.target.value as JobStatus)}
            >
              {Object.values(JobStatus).map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Source"
              fullWidth
              value={formData.source}
              onChange={(e) => handleChange("source", e.target.value)}
              placeholder="e.g., LinkedIn, Company Website, Referral"
            />

            {/* Tags */}
            <Box>
              <TextField
                label="Tags"
                fullWidth
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={handleAddTag} edge="end">
                        <AddIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                placeholder="Press Enter or click + to add tag"
              />
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                {formData.tags.map((tag) => (
                  <Chip
                    key={tag}
                    label={tag}
                    onDelete={() => handleRemoveTag(tag)}
                    size="small"
                  />
                ))}
              </Box>
            </Box>

            {/* Interview Dates */}
            <Box>
              <TextField
                label="Interview Dates"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={interviewDateInput}
                onChange={(e) => setInterviewDateInput(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={handleAddInterviewDate} edge="end">
                        <AddIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 1 }}>
                {formData.interviewDates.map((date) => (
                  <Chip
                    key={date}
                    label={date}
                    onDelete={() => handleRemoveInterviewDate(date)}
                    size="small"
                    icon={<DeleteIcon />}
                  />
                ))}
              </Box>
            </Box>

            <TextField
              label="Notes"
              fullWidth
              multiline
              rows={3}
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Additional notes about this job application..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="contained" color="primary">
            Add Job
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default JobForm;
