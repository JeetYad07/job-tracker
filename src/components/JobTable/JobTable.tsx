import { DataGrid } from "@mui/x-data-grid";
import { sampleJobs } from "../../data/sampleJobs";
import  { type Job, JobStatus } from "../../types/jobTypes";
import { Chip,type ChipProps, Paper } from "@mui/material";

const JobTable = () => {
  // 1. Columns configuration
  const columns = [
    { field: "title", headerName: "Job Title", flex: 1 },
    { field: "company", headerName: "Company", flex: 1 },
    { field: "applicationDate", headerName: "Applied On", flex: 1 },
    { field: "status", headerName: "Status", flex: 1, 
        renderCell:(params: any) => {
            const value = params.value;
            let color: ChipProps['color'];
            switch(value){
                case JobStatus.Applied: color = "default"; break;
                case JobStatus.InterviewScheduled: color = "info"; break;
                case JobStatus.InterviewCompleted: color = "warning"; break;
                case JobStatus.OfferReceived: color = "success"; break;
                case JobStatus.Rejected: color = "error"; break;
                default: color = "default";
            }
            return <Chip label={value} color={color} variant="filled"/>
        }
     },
    { field: "source", headerName: "Source", flex: 1 },
    { field: "tags", headerName: "Tags", flex: 1 },
    { field: "notes", headerName: "Notes", flex: 1 },
    { field: "interviewDates", headerName: "Interview Dates", flex: 1 },
    { field: "createdAt", headerName: "Created On", flex: 1 },
    { field: "updatedAt", headerName: "Updated On", flex: 1 },
    { field: "actions", headerName: "Action", flex: 1 },
  ];

  //2. Data Source
  const rows: Job[] = sampleJobs;
  return (
    <Paper elevation={3} sx={{ p: 2 }}>
    <DataGrid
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
/>

    </Paper>
  );
};

export default JobTable;
