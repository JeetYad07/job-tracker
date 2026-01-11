import {
  Box,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Paper,
  InputAdornment,
} from "@mui/material";
import { JobStatus } from "../../types/jobTypes";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import FilterListIcon from "@mui/icons-material/FilterList";

export interface FilterState {
  search: string;
  status: JobStatus | "all";
  source: string;
  tags: string[];
}

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  availableTags: string[];
  availableSources: string[];
}

const FilterBar = ({
  filters,
  onFilterChange,
  availableTags,
  availableSources,
}: FilterBarProps) => {
  const handleSearchChange = (value: string) => {
    onFilterChange({ ...filters, search: value });
  };

  const handleStatusChange = (value: JobStatus | "all") => {
    onFilterChange({ ...filters, status: value });
  };

  const handleSourceChange = (value: string) => {
    onFilterChange({ ...filters, source: value });
  };

  const handleTagToggle = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    onFilterChange({ ...filters, tags: newTags });
  };

  const handleClearFilters = () => {
    onFilterChange({
      search: "",
      status: "all",
      source: "all",
      tags: [],
    });
  };

  const hasActiveFilters =
    filters.search !== "" ||
    filters.status !== "all" ||
    filters.source !== "all" ||
    filters.tags.length > 0;

  return (
    <Paper
      elevation={3}
      sx={{
        mb: 3,
        overflow: "hidden",
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        background: "linear-gradient(to bottom, rgba(76, 155, 228, 0.02), rgba(255, 255, 255, 0.02))",
      }}
    >
      {/* Header Section */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #4c9be4ff 0%, #a8547dff 100%)",
          color: "white",
          px: 3,
          py: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <FilterListIcon sx={{ fontSize: 28 }} />
          <Box
            sx={{
              fontSize: "1.25rem",
              fontWeight: 600,
              letterSpacing: "0.5px",
            }}
          >
            Filters & Search
          </Box>
        </Box>
        {hasActiveFilters && (
          <IconButton
            size="small"
            onClick={handleClearFilters}
            title="Clear all filters"
            sx={{
              color: "white",
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.2)",
              },
            }}
          >
            <ClearIcon />
          </IconButton>
        )}
      </Box>

      {/* Filter Content */}
      <Box sx={{ p: 3 }}>
        {/* Main Filter Row */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "2fr 1fr 1fr" },
            gap: 2.5,
            mb: availableTags.length > 0 || hasActiveFilters ? 3 : 0,
          }}
        >
          {/* Search */}
          <TextField
            fullWidth
            placeholder="Search by job title or company..."
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.paper",
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  backgroundColor: "grey.50",
                },
                "&.Mui-focused": {
                  backgroundColor: "background.paper",
                  boxShadow: "0 0 0 3px rgba(76, 155, 228, 0.1)",
                },
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "primary.main" }} />
                </InputAdornment>
              ),
              endAdornment:
                filters.search && (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => handleSearchChange("")}
                      edge="end"
                      sx={{
                        "&:hover": {
                          backgroundColor: "primary.light",
                          color: "white",
                        },
                      }}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
            }}
          />

          {/* Status Filter */}
          <TextField
            select
            label="Status"
            value={filters.status}
            onChange={(e) => handleStatusChange(e.target.value as JobStatus | "all")}
            fullWidth
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.paper",
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  backgroundColor: "grey.50",
                },
                "&.Mui-focused": {
                  backgroundColor: "background.paper",
                  boxShadow: "0 0 0 3px rgba(76, 155, 228, 0.1)",
                },
              },
            }}
          >
            <MenuItem value="all">All Statuses</MenuItem>
            {Object.values(JobStatus).map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </TextField>

          {/* Source Filter */}
          <TextField
            select
            label="Source"
            value={filters.source}
            onChange={(e) => handleSourceChange(e.target.value)}
            fullWidth
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.paper",
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  backgroundColor: "grey.50",
                },
                "&.Mui-focused": {
                  backgroundColor: "background.paper",
                  boxShadow: "0 0 0 3px rgba(76, 155, 228, 0.1)",
                },
              },
            }}
          >
            <MenuItem value="all">All Sources</MenuItem>
            {availableSources.map((source) => (
              <MenuItem key={source} value={source}>
                {source}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {/* Tags Filter Section */}
        {availableTags.length > 0 && (
          <Box
            sx={{
              mt: 3,
              pt: 3,
              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box
              sx={{
                mb: 2,
                fontSize: "0.9375rem",
                fontWeight: 500,
                color: "text.primary",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 4,
                  height: 4,
                  borderRadius: "50%",
                  backgroundColor: "primary.main",
                }}
              />
              Filter by Tags
            </Box>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
              {availableTags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onClick={() => handleTagToggle(tag)}
                  color={filters.tags.includes(tag) ? "primary" : "default"}
                  variant={filters.tags.includes(tag) ? "filled" : "outlined"}
                  size="medium"
                  clickable
                  sx={{
                    fontWeight: filters.tags.includes(tag) ? 600 : 400,
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: 2,
                    },
                    ...(filters.tags.includes(tag) && {
                      background: "linear-gradient(135deg, #4c9be4ff 0%, #a8547dff 100%)",
                      color: "white",
                      border: "none",
                    }),
                  }}
                />
              ))}
            </Box>
          </Box>
        )}

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <Box
            sx={{
              mt: 3,
              pt: 3,
              borderTop: "1px solid",
              borderColor: "divider",
              display: "flex",
              gap: 1.5,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                fontSize: "0.9375rem",
                fontWeight: 500,
                color: "text.primary",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 4,
                  height: 4,
                  borderRadius: "50%",
                  backgroundColor: "success.main",
                }}
              />
              Active filters:
            </Box>
            {filters.search && (
              <Chip
                label={`Search: "${filters.search}"`}
                size="small"
                onDelete={() => handleSearchChange("")}
                color="primary"
                sx={{
                  fontWeight: 500,
                  "& .MuiChip-deleteIcon": {
                    color: "inherit",
                  },
                }}
              />
            )}
            {filters.status !== "all" && (
              <Chip
                label={`Status: ${filters.status}`}
                size="small"
                onDelete={() => handleStatusChange("all")}
                color="primary"
                sx={{
                  fontWeight: 500,
                  "& .MuiChip-deleteIcon": {
                    color: "inherit",
                  },
                }}
              />
            )}
            {filters.source !== "all" && (
              <Chip
                label={`Source: ${filters.source}`}
                size="small"
                onDelete={() => handleSourceChange("all")}
                color="primary"
                sx={{
                  fontWeight: 500,
                  "& .MuiChip-deleteIcon": {
                    color: "inherit",
                  },
                }}
              />
            )}
            {filters.tags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                onDelete={() => handleTagToggle(tag)}
                color="primary"
                sx={{
                  fontWeight: 500,
                  "& .MuiChip-deleteIcon": {
                    color: "inherit",
                  },
                }}
              />
            ))}
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default FilterBar;
