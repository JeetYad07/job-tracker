import { useState } from "react";
import { DataGrid, useGridApiRef, type GridColDef, type GridRenderCellParams } from "@mui/x-data-grid";
import { type Job, JobStatus } from "../../types/jobTypes";
import { Chip, type ChipProps, Paper, Snackbar, Alert, Box } from "@mui/material";
import { IconButton } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";

// Define the type for the snackbar messages
interface SnackbarState {
  open: boolean;
  message: string;
  type: "success" | "error" | "info";
}

interface JobTableProps {
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
}

const JobTable = ({ jobs, setJobs }: JobTableProps) => {

  // Track which row is being edited (for custom edit buttons)
  const [editingRowId, setEditingRowId] = useState<number | null>(null);

  // Keep a copy of the original row before editing (for cancel)
  const [originalRow, setOriginalRow] = useState<Job | null>(null);

  // Snackbar for messages
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    type: "info",
  });

  // Cancel confirmation dialog
  const [showCancelDialog, setShowCancelDialog] = useState<boolean>(false);

  // Delete confirmation dialog
  const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);

  const apiRef = useGridApiRef();

  /**
   * Validates a job update
   * Returns null if valid, or an error message string if invalid
   */
  function validateJobUpdate(newRow: Job, oldRow?: Job): string | null {
    // Required field checks
    if (!newRow.title || newRow.title.trim() === "") {
      return "Job title cannot be empty.";
    }

    if (!newRow.company || newRow.company.trim() === "") {
      return "Company name cannot be empty.";
    }

    if (!Object.values(JobStatus).includes(newRow.status)) {
      return "Invalid job status.";
    }

    // Date validation
    const date = new Date(newRow.applicationDate);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // Set to end of day for comparison
    if (isNaN(date.getTime())) {
      return "Invalid application date.";
    }
    if (date > today) {
      return "Application date cannot be in the future.";
    }

    // Logical status flow validation
    if (
      oldRow &&
      oldRow.status === JobStatus.Applied &&
      newRow.status === JobStatus.OfferReceived
    ) {
      return "You must complete interviews before receiving an offer.";
    }

    return null;
  }

  /**
   * Formats a date string for display
   */
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  /**
   * Handles clicking the edit button - enters edit mode
   */
  const handleEditClick = (row: Job) => {
    setEditingRowId(row.id);
    setOriginalRow({ ...row }); // Store a copy for cancel
    // Start DataGrid edit mode
    apiRef.current?.startRowEditMode({ id: row.id });
  };

  /**
   * Handles clicking the save button - triggers save via DataGrid
   */
  const handleSaveClick = (rowId: number) => {
    // Stop edit mode, which triggers processRowUpdate
    apiRef.current?.stopRowEditMode({ id: rowId });
  };

  /**
   * Handles clicking the cancel button - shows confirmation dialog
   */
  const handleCancelClick = () => {
    setShowCancelDialog(true);
  };

  /**
   * Confirms cancellation - restores original data and exits edit mode
   */
  const handleConfirmCancel = () => {
    if (originalRow) {
      // Restore original row data
      setJobs((prev) =>
        prev.map((job) => (job.id === originalRow.id ? originalRow : job))
      );
      // Cancel edit mode in DataGrid
      apiRef.current?.stopRowEditMode({ id: originalRow.id, ignoreModifications: true });
      setSnackbar({
        open: true,
        message: `Your changes to "${originalRow.title}" were discarded.`,
        type: "info",
      });
    }
    setEditingRowId(null);
    setShowCancelDialog(false);
  };

  /**
   * Closes the snackbar
   */
  const handleSnackbarClose = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  /**
   * Handles delete button click - shows confirmation dialog
   */
  const handleDeleteClick = (job: Job) => {
    setJobToDelete(job);
    setShowDeleteDialog(true);
  };

  /**
   * Confirms deletion - removes job from the list
   */
  const handleConfirmDelete = () => {
    if (jobToDelete) {
      const deletedTitle = jobToDelete.title;
      setJobs((prev) => prev.filter((job) => job.id !== jobToDelete.id));
      setShowDeleteDialog(false);
      setJobToDelete(null);
      setSnackbar({
        open: true,
        message: `"${deletedTitle}" has been deleted.`,
        type: "info",
      });
    }
  };


  /**
   * Processes row update when DataGrid saves changes
   * This is called automatically when edit mode is stopped
   */
  const handleProcessRowUpdate = (newRow: Job, oldRow: Job) => {
    const errorMessage = validateJobUpdate(newRow, oldRow);
    if (errorMessage) {
      throw new Error(errorMessage); // This triggers onProcessRowUpdateError
    }

    // Update the jobs state
    const updatedJobs = jobs.map((job) =>
      job.id === newRow.id ? { ...newRow, updatedAt: new Date().toISOString().split("T")[0] } : job
    );
    setJobs(updatedJobs);

    // Exit edit mode
    setEditingRowId(null);
    setOriginalRow(null);

    // Show success message
    setSnackbar({
      open: true,
      message: "Job updated successfully!",
      type: "success",
    });

    return newRow;
  };

  // Column definitions with proper types
  const columns: GridColDef<Job>[] = [
    { field: "title", headerName: "Job Title", flex: 1, editable: true },
    { field: "company", headerName: "Company", flex: 1, editable: true },
    {
      field: "applicationDate",
      headerName: "Applied On",
      flex: 1,
      editable: true,
      valueFormatter: (value) => formatDate(value),
    },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      editable: true,
      renderCell: (params: GridRenderCellParams<Job, JobStatus>) => {
        const value = params.value;
        let color: ChipProps["color"];
        switch (value) {
          case JobStatus.Applied:
            color = "default";
            break;
          case JobStatus.InterviewScheduled:
            color = "info";
            break;
          case JobStatus.InterviewCompleted:
            color = "warning";
            break;
          case JobStatus.OfferReceived:
            color = "success";
            break;
          case JobStatus.Rejected:
            color = "error";
            break;
          default:
            color = "default";
        }
        return <Chip label={value} color={color} variant="filled" size="small" />;
      },
    },
    { field: "source", headerName: "Source", flex: 1, editable: true },
    {
      field: "tags",
      headerName: "Tags",
      flex: 1,
      editable: false, // Arrays need custom editor, so disable for now
      renderCell: (params: GridRenderCellParams<Job, string[]>) => {
        const tags = params.value || [];
        return (
          <Box
            sx={{
              display: "flex",
              gap: 0.5, // 4px equivalent (0.5 * 8px)
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: tags.length > 0 ? "flex-start" : "center",
              width: "100%",
              minHeight: "100%",
              py: 0.5, // Vertical padding
              px: 0.75, // Horizontal padding
              border: "1px solid",
              borderColor: "divider", // Uses theme color
              borderRadius: 1, // 4px
              backgroundColor: "grey.50", // Light gray background
              boxShadow: 1, // Subtle shadow using theme
            }}
          >
            {tags.length > 0 ? (
              tags.map((tag, idx) => (
                <Chip
                  key={idx}
                  label={tag}
                  size="small"
                  variant="outlined"
                  sx={{
                    borderColor: "grey.300",
                    backgroundColor: "grey.50",
                    "&:hover": {
                      backgroundColor: "grey.100",
                    },
                  }}
                />
              ))
            ) : (
              <Box
                component="span"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.875rem",
                  fontStyle: "italic",
                }}
              >
                —
              </Box>
            )}
          </Box>
        );
      },
    },
    {
      field: "notes",
      headerName: "Notes",
      flex: 1,
      editable: true,
      renderCell: (params: GridRenderCellParams<Job, string>) => {
        const notes = params.value || "";
        return (
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: "200px",
            }}
            title={notes}
          >
            {notes || "—"}
          </span>
        );
      },
    },
    {
      field: "interviewDates",
      headerName: "Interview Dates",
      flex: 1,
      editable: false, // Arrays need custom editor, so disable for now
      renderCell: (params: GridRenderCellParams<Job, string[]>) => {
        const dates = params.value || [];
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {dates.length > 0 ? (
              dates.map((date, idx) => (
                <span key={idx} style={{ fontSize: "0.875rem" }}>
                  {formatDate(date)}
                </span>
              ))
            ) : (
              <span style={{ color: "#999" }}>—</span>
            )}
          </div>
        );
      },
    },
    {
      field: "createdAt",
      headerName: "Created On",
      flex: 1,
      editable: false, // Usually shouldn't be editable
      valueFormatter: (value) => formatDate(value),
    },
    {
      field: "updatedAt",
      headerName: "Updated On",
      flex: 1,
      editable: false, // Usually shouldn't be editable
      valueFormatter: (value) => formatDate(value),
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1,
      editable: false, // Actions column should never be editable
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams<Job>) => {
        const row = params.row;

        // If this row is in edit mode
        if (editingRowId === row.id) {
          return (
            <>
              {/* Save Button */}
              <IconButton
                color="success"
                onClick={() => handleSaveClick(row.id)}
                size="small"
              >
                <SaveIcon />
              </IconButton>

              {/* Cancel Button */}
              <IconButton
                color="error"
                onClick={handleCancelClick}
                size="small"
              >
                <CancelIcon />
              </IconButton>
            </>
          );
        }

        // If not editing, show Edit and Delete buttons
        return (
          <>
            <IconButton
              color="primary"
              onClick={() => handleEditClick(row)}
              disabled={editingRowId !== null} // Disable while another row is editing
              size="small"
              title="Edit job"
            >
              <EditIcon />
            </IconButton>
            <IconButton
              color="error"
              onClick={() => handleDeleteClick(row)}
              disabled={editingRowId !== null} // Disable while editing
              size="small"
              title="Delete job"
            >
              <DeleteIcon />
            </IconButton>
          </>
        );
      },
    },
  ];

  return (
    <>
      <Paper elevation={3} sx={{ p: 2 }}>
        <DataGrid
          apiRef={apiRef}
          editMode="row"
          rows={jobs} // Use jobs state instead of sampleJobs
          columns={columns}
          getRowId={(row) => row.id}
          autoHeight
          disableColumnMenu
          disableRowSelectionOnClick
          sx={{
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#4c9be4ff",
            },
            "& .MuiDataGrid-columnHeader": {
              backgroundColor: "#a8547dff",
              color: "#fff",
              fontWeight: "bold",
            },
          }}
          pageSizeOptions={[5, 10, 25, 50, 100]}
          initialState={{
            pagination: {
              paginationModel: { pageSize: 10 },
            },
          }}
          processRowUpdate={handleProcessRowUpdate}
          onProcessRowUpdateError={(error) => {
            setSnackbar({ open: true, message: error.message, type: "error" });
          }}
        />
      </Paper>

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={showCancelDialog}
        onClose={() => setShowCancelDialog(false)}
      >
        <DialogTitle>Discard changes?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to discard your edits for this job?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCancelDialog(false)}>Keep Editing</Button>
          <Button color="error" onClick={handleConfirmCancel}>
            Discard Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setJobToDelete(null);
        }}
      >
        <DialogTitle>Delete job?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete "{jobToDelete?.title}" at {jobToDelete?.company}? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setShowDeleteDialog(false);
              setJobToDelete(null);
            }}
          >
            Cancel
          </Button>
          <Button color="error" onClick={handleConfirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.type}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default JobTable;
