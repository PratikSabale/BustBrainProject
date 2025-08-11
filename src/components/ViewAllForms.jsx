import React from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  Typography,
  IconButton,
  Grid,
  CircularProgress,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from "@mui/material";
import { Delete, Edit, Visibility } from "@mui/icons-material";
import axios from "axios";

function ViewAllForms() {
  const [forms, setForms] = React.useState([]);
  const [selectedForm, setSelectedForm] = React.useState(null);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  const populateFormsData = () => {
    axios
      .get("http://localhost:5000/api/forms")
      .then((response) => {
        setForms(response?.data || []);
      })
      .catch((err) => {
        console.error("Error fetching forms:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  React.useEffect(() => {
    populateFormsData();
  }, []);

  const handleView = (form) => {
    setSelectedForm(form);
    setOpen(true);
  };

  const deleteForm = async (id) => {
    if (window.confirm("Are you sure you want to delete this form?")) {
      try {
        await axios.delete(`http://localhost:5000/api/forms/${id}`);
        setForms(forms.filter((f) => f._id !== id));
      } catch (error) {
        console.error("Error deleting form", error);
      }
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        All Forms
      </Typography>
      <Grid container spacing={3}>
        {forms.map((form) => (
          <Grid item xs={12} sm={6} md={4} key={form._id}>
            <Card
              sx={{ height: "100%", display: "flex", flexDirection: "column" }}
            >
              {form.headerImage && form.headerImage !== "null" && (
                <CardMedia
                  component="img"
                  height="140"
                  image={form.headerImage}
                  alt={form.title}
                />
              )}
              <CardHeader
                title={form.title || "Untitled Form"}
                subheader={new Date(form.createdAt).toLocaleDateString()}
              />
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  {form.description || "No description provided"}
                </Typography>
              </CardContent>
              <Box
                sx={{ display: "flex", justifyContent: "space-between", p: 2 }}
              >
                <Tooltip title="View">
                  <IconButton color="primary" onClick={() => handleView(form)}>
                    <Visibility />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Delete">
                  <IconButton
                    color="error"
                    onClick={() => deleteForm(form._id)}
                  >
                    <Delete />
                  </IconButton>
                </Tooltip>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>{selectedForm?.title}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body1" gutterBottom>
            {selectedForm?.description}
          </Typography>

          {selectedForm?.headerImage && (
            <Box sx={{ textAlign: "center", mb: 2 }}>
              <img
                src={selectedForm.headerImage}
                alt={selectedForm.title}
                style={{ width: "100%", maxHeight: "100%", objectFit: "cover" }}
              />
            </Box>
          )}

          {selectedForm?.questions?.length > 0 ? (
            selectedForm.questions.map((q, idx) => (
              <Box
                key={idx}
                sx={{ mb: 3, p: 2, border: "1px solid #ddd", borderRadius: 2 }}
              >
                <Typography variant="h6">
                  Q{idx + 1}. {q.title}
                </Typography>
                <Typography variant="subtitle2" color="text.secondary">
                  Type: {q.type} | Required: {q.required ? "Yes" : "No"}
                </Typography>
                {q.description && (
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {q.description}
                  </Typography>
                )}

                {q.type === "categorize" && (
                  <>
                    <Typography variant="subtitle1" sx={{ mt: 2 }}>
                      Categories:
                    </Typography>
                    <ul>
                      {q.options?.categories?.map((cat, i) => (
                        <li key={i}>{cat}</li>
                      ))}
                    </ul>

                    <Typography variant="subtitle1">Items:</Typography>
                    <ul>
                      {q.options?.items?.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}

                {q.type === "cloze" && (
                  <>
                    <Typography variant="subtitle1" sx={{ mt: 2 }}>
                      Text:
                    </Typography>
                    <Typography variant="body2">{q.options?.text}</Typography>

                    {q.options?.blanks?.length > 0 && (
                      <>
                        <Typography variant="subtitle1">Blanks:</Typography>
                        <ul>
                          {q.options.blanks.map((blank, i) => (
                            <li key={i}>
                              Position: {blank.position} — Correct Answer:{" "}
                              {blank.correctAnswer}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </>
                )}

                {q.type === "comprehension" && (
                  <>
                    <Typography variant="subtitle1" sx={{ mt: 2 }}>
                      Passage:
                    </Typography>
                    <Typography variant="body2">
                      {q.options?.passage}
                    </Typography>

                    {q.options?.questions?.length > 0 && (
                      <>
                        <Typography variant="subtitle1" sx={{ mt: 2 }}>
                          Questions:
                        </Typography>
                        {q.options.questions.map((qa, i) => (
                          <Box key={i} sx={{ mb: 1 }}>
                            <Typography variant="body2">
                              Q: {qa.questionText}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              A: {qa.answer}
                            </Typography>
                          </Box>
                        ))}
                      </>
                    )}
                  </>
                )}
              </Box>
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No questions added.
            </Typography>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ViewAllForms;
