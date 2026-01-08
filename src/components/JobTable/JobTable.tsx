import { useState } from "react";
import { DataGrid, useGridApiRef } from "@mui/x-data-grid";
import { sampleJobs } from "../../data/sampleJobs";
import { type Job, JobStatus } from "../../types/jobTypes";
import { Chip, type ChipProps, Paper } from "@mui/material";
import { IconButton, CircularProgress } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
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
  type: "success" | "error" | "info" | "";
}

const JobTable = () => {
  // 1️⃣ Store all job data
  const [jobs, setJobs] = useState<Job[]>(sampleJobs);

  // 2️⃣ Track which row is being edited
  const [editingRowId, setEditingRowId] = useState<number | null>(null);

  // 3️⃣ Track which row is currently being saved
  const [savingRowId, setSavingRowId] = useState<number | null>(null);

  // 4️⃣ Keep a copy of the original row before editing (for cancel)
  const [originalRow, setOriginalRow] = useState<Job | null>(null);

  // 5️⃣ Snackbar for messages
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    type: "",
  });

  // 6️⃣ Cancel confirmation dialog
  const [showCancelDialog, setShowCancelDialog] = useState<boolean>(false);
  const [pendingCancelRowId, setPendingCancelRowId] = useState<number | null>(
    null
  );

  const apiRef = useGridApiRef();

  function validateJobUpdate(newRow: Job, oldRow?: Job): string | null {
    // 🟢 Required field checks
    if (!newRow.title || newRow.title.trim() === "") {
      return "Job title cannot be empty.";
    }

    if (!newRow.company || newRow.company.trim() === "") {
      return "Company name cannot be empty.";
    }

    if (!Object.values(JobStatus).includes(newRow.status)) {
      return "Invalid job status.";
    }

    // 📅 Date validation
    const date = new Date(newRow.applicationDate);
    const today = new Date();
    if (isNaN(date.getTime())) {
      return "Invalid application date.";
    }
    if (date > today) {
      return "Application date cannot be in the future.";
    }

    // 🔁 Logical status flow (optional)
    if (
      oldRow &&
      oldRow.status === JobStatus.Applied &&
      newRow.status === JobStatus.OfferReceived
    ) {
      return "You must complete interviews before receiving an offer.";
    }

    // ✅ Everything looks good
    return null;
  }

  const handleEditClick = (row: Job) => {
    if (editingRowId === row.id) {
      // 💾 Save Mode
      // validate new data (you’ll write a validation function later)
      const isValid = validateJobUpdate(row);
      if (!isValid) {
        setSnackbar({
          open: true,
          message: "Validation failed!",
          type: "error",
        });
        return;
      }

      // simulate save process
      setSavingRowId(row.id);

      setSavingRowId(row.id);

      setTimeout(() => {
        // perform your update here
        const updatedJobs = jobs.map((job) => (job.id === row.id ? row : job));
        setJobs(updatedJobs);

        setSavingRowId(null); // turn spinner OFF
        setEditingRowId(null);
        setSnackbar({
          open: true,
          message: "Job updated successfully!",
          type: "success",
        });
      }, 1000); // 1 second delay so spinner shows
    } else {
      // ✏️ Enter edit mode
      setEditingRowId(row.id);
      setOriginalRow({ ...row }); // store a copy for cancel
    }
  };

  const handleCancelClick = (rowId: number) => {
    setShowCancelDialog(true);
    setPendingCancelRowId(rowId);
  };

  // called when user confirms discard
  const handleConfirmCancel = () => {
    if (originalRow) {
      setJobs((prev) =>
        prev.map((job) => (job.id === originalRow.id ? originalRow : job))
      );
    }
    setEditingRowId(null);
    setShowCancelDialog(false);
    setSnackbar({
      open: true,
      message: `Your changes to "${originalRow?.title}" were discarded.`,
      type: "info",
    });
  };

  const handleSnackbarClose = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleProcessRowUpdate = (newRow: Job, oldRow: Job) => {
    const errorMessage = validateJobUpdate(newRow, oldRow);
    if (errorMessage) {
      throw new Error(errorMessage); // triggers the error snackbar
    }

    // Replace old row with new
    const updatedJobs = jobs.map((job) =>
      job.id === newRow.id ? newRow : job
    );
    setJobs(updatedJobs);

    setSnackbar({
      open: true,
      message: "Job updated successfully!",
      type: "success",
    });

    return newRow;
  };

  // 1. Columns configuration
  const columns = [
    { field: "title", headerName: "Job Title", flex: 1, editable: true },
    { field: "company", headerName: "Company", flex: 1, editable: true },
    {
      field: "applicationDate",
      headerName: "Applied On",
      flex: 1,
      editable: true,
    },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      editable: true,
      renderCell: (params: any) => {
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
        return <Chip label={value} color={color} variant="filled" />;
      },
    },
    { field: "source", headerName: "Source", flex: 1, editable: true },
    { field: "tags", headerName: "Tags", flex: 1, editable: true },
    { field: "notes", headerName: "Notes", flex: 1, editable: true },
    {
      field: "interviewDates",
      headerName: "Interview Dates",
      flex: 1,
      editable: true,
    },
    { field: "createdAt", headerName: "Created On", flex: 1, editable: true },
    { field: "updatedAt", headerName: "Updated On", flex: 1, editable: true },

    {
      field: "actions",
      headerName: "Actions",
      flex: 1,
      editable: true,
      renderCell: (params: any) => {
        const row = params.row as Job;

        // If this row is in edit mode
        if (editingRowId === row.id) {
          return (
            <>
              {/* 💾 Save Button */}
              <IconButton
                color="success"
                onClick={() => {
                  if (apiRef.current) {
                    apiRef.current.stopRowEditMode({ id: row.id });
                  }

                  handleEditClick(row);
                }}
                disabled={savingRowId === row.id}
              >
                {savingRowId === row.id ? (
                  <CircularProgress size={20} />
                ) : (
                  <SaveIcon />
                )}
              </IconButton>

              {/* ❌ Cancel Button */}
              <IconButton
                color="error"
                onClick={() => handleCancelClick(row.id)}
                disabled={savingRowId === row.id}
              >
                <CancelIcon />
              </IconButton>
            </>
          );
        }

        // If not editing, show ✏️ Edit button
        return (
          <IconButton
            color="primary"
            onClick={() => handleEditClick(row)}
            disabled={editingRowId !== null} // disable while another row is editing
          >
            <EditIcon />
          </IconButton>
        );
      },
    },
  ];

  //2. Data Source
  const rows: Job[] = sampleJobs;
  return (
    <>
      <Paper elevation={3} sx={{ p: 2 }}>
        <DataGrid
          apiRef={apiRef}
          editMode="row"
          rows={rows}
          columns={columns}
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
          pageSizeOptions={[5]}
          processRowUpdate={handleProcessRowUpdate}
          onProcessRowUpdateError={(error) => {
            setSnackbar({ open: true, message: error.message, type: "error" });
          }}
        />
      </Paper>
      <Dialog
        open={showCancelDialog}
        onClose={() => {
          setShowCancelDialog(false);
          setPendingCancelRowId(null);
        }}
      >
        <DialogTitle>Discard changes?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to discard your edits for this job?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setShowCancelDialog(false);
              setPendingCancelRowId(null);
            }}
          >
            Keep Editing
          </Button>
          <Button color="error" onClick={handleConfirmCancel}>
            Discard Changes
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default JobTable;
