import React, { useState, useCallback } from "react";
import {
  Add as AddIcon,
  Visibility as EyeIcon,
  Save as SaveIcon,
  Image as ImageIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Typography,
  Divider,
} from "@mui/material";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import ViewAllForms from "./ViewAllForms";

export default function FormBuilder() {
  const [formData, setFormData] = useState({
    id: "",
    title: "Untitled Form",
    description: "",
    headerImage: "",
    headerImageFile: null,
    questions: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showAllForms, setShowAllForms] = useState(false);

  const addQuestion = (type) => {
    const newQuestion = {
      id: Date.now().toString(),
      type,
      title: `New ${type} Question`,
      description: "",
      required: false,
      options:
        type === "categorize"
          ? { categories: [], items: [] }
          : type === "cloze"
          ? { text: "", blanks: [] }
          : { passage: "", questions: [] },
    };

    setFormData((prev) => ({
      ...prev,
      questions: [...prev.questions, newQuestion],
    }));
    setSelectedQuestion((prev) => (prev !== null ? prev + 1 : 0));
  };

  const updateQuestion = (index, question) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) => (i === index ? question : q)),
    }));
  };

  const deleteQuestion = (index) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
    setSelectedQuestion(null);
  };

  const saveForm = async () => {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("headerImage", formData.headerImageFile);
      formDataToSend.append("questions", JSON.stringify(formData.questions));

      await axios
        .post("http://localhost:5000/api/forms", formDataToSend, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        })
        .then((response) => {
          alert("Form Saved successfully", response.data);
          setFormData({
            id: "",
            title: "Untitled Form",
            description: "",
            headerImage: "",
            headerImageFile: null,
            questions: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        });
    } catch (err) {
      console.error("Error saving form:", err);
    }
  };

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setFormData((prev) => ({
          ...prev,
          headerImage: reader.result,
          headerImageFile: file,
        }));
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  if (showPreview) {
    return (
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default", p: 3 }}>
        <Button
          variant="outlined"
          onClick={() => setShowPreview(false)}
          sx={{
            mb: 3,
            background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
            textTransform: "none",
          }}
        >
          Back to Editor
        </Button>
        <FormPreview formData={formData} />
      </Box>
    );
  }

  if (showAllForms) {
    return (
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default", p: 3 }}>
        <Button
          variant="outlined"
          onClick={() => setShowAllForms(false)}
          sx={{
            mb: 3,
            background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
            textTransform: "none",
          }}
        >
          Back to Editor
        </Button>
        <ViewAllForms />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          p: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
        }}
      >
        <TextField
          value={formData.title}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, title: e.target.value }))
          }
          variant="standard"
          placeholder="Form Title"
          InputProps={{
            disableUnderline: true,
            sx: { fontSize: "1.25rem", fontWeight: 600 },
          }}
        />
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<EyeIcon />}
            onClick={() => setShowAllForms(true)}
            sx={{
              textTransform: "none",
              background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
            }}
          >
            View All Forms
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<EyeIcon />}
            onClick={() => setShowPreview(true)}
            sx={{
              textTransform: "none",
              background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
            }}
          >
            Preview
          </Button>
          <Button
            size="small"
            startIcon={<SaveIcon />}
            sx={{ textTransform: "none" }}
            onClick={saveForm}
          >
            Save Form
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: "flex" }}>
        <Box
          sx={{
            width: 300,
            borderRight: 1,
            borderColor: "divider",
            height: "calc(100vh - 64px)",
            overflowY: "auto",
            p: 2,
            background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
          }}
        >
          <Typography variant="h6" gutterBottom>
            Add Questions
          </Typography>

          <Card
            sx={{
              mb: 3,
            }}
          >
            <CardHeader
              avatar={<ImageIcon color="primary" />}
              title={<Typography variant="subtitle1">Header Image</Typography>}
            />
            <CardContent>
              <Box
                {...getRootProps()}
                sx={{
                  border: "2px dashed",
                  borderColor: isDragActive ? "primary.main" : "divider",
                  borderRadius: 2,
                  p: 2,
                  textAlign: "center",
                  cursor: "pointer",
                  bgcolor: isDragActive ? "action.hover" : "transparent",
                  background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
                }}
              >
                <input {...getInputProps()} />
                {formData.headerImage ? (
                  <Box>
                    <img
                      src={formData.headerImage}
                      alt="Header Preview"
                      style={{
                        width: "100%",
                        height: "auto",
                        borderRadius: 8,
                        marginBottom: 8,
                      }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Click or drag to change image
                    </Typography>
                  </Box>
                ) : isDragActive ? (
                  <Typography>Drop the image here...</Typography>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Drag & drop an image here, or click to upload
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>

          <QuestionTypeCard
            title="Categorize"
            description="Drag items into categories"
            onClick={() => addQuestion("categorize")}
          />
          <QuestionTypeCard
            title="Cloze"
            description="Fill in the blanks"
            onClick={() => addQuestion("cloze")}
          />
          <QuestionTypeCard
            title="Comprehension"
            description="Reading passage with questions"
            onClick={() => addQuestion("comprehension")}
          />

          {formData.questions.length > 0 && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Questions ({formData.questions.length})
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {formData.questions.map((question, index) => (
                  <Card
                    key={question.id}
                    sx={{
                      p: 1,
                      cursor: "pointer",
                      border:
                        selectedQuestion === index
                          ? "1px solid"
                          : "1px solid transparent",
                      borderColor:
                        selectedQuestion === index ? "primary.main" : "divider",
                      bgcolor:
                        selectedQuestion === index
                          ? "primary.light"
                          : "background.paper",
                    }}
                    onClick={() => setSelectedQuestion(index)}
                  >
                    <Typography variant="body2" fontWeight={500}>
                      {index + 1}. {question.title}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ textTransform: "capitalize" }}
                    >
                      {question.type}
                    </Typography>
                  </Card>
                ))}
              </Box>
            </Box>
          )}
        </Box>

        <Box sx={{ flex: 1 }}>
          {selectedQuestion !== null && formData.questions[selectedQuestion] ? (
            <QuestionEditor
              question={formData.questions[selectedQuestion]}
              onUpdate={(question) =>
                updateQuestion(selectedQuestion, question)
              }
              onDelete={() => deleteQuestion(selectedQuestion)}
            />
          ) : (
            <Box
              sx={{
                height: "calc(100vh - 64px)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                gap: 2,
                background: "#E9ECF1",
              }}
            >
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: "primary.main",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                  background: "#0f9db6ff",
                }}
              >
                <AddIcon sx={{ color: "#fff", fontSize: 32 }} />
              </Box>
              <Typography variant="h6">Start Building Your Form</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Add questions from the sidebar to start creating your custom
                form.
              </Typography>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  variant="outlined"
                  sx={{
                    background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
                    textTransform: "none",
                  }}
                  onClick={() => addQuestion("categorize")}
                >
                  Add Categorize
                </Button>
                <Button
                  variant="outlined"
                  sx={{
                    background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
                    textTransform: "none",
                  }}
                  onClick={() => addQuestion("cloze")}
                >
                  Add Cloze
                </Button>
                <Button
                  variant="outlined"
                  sx={{
                    background: "linear-gradient(to right, #E0F7FA, #FFFDE7)",
                    textTransform: "none",
                  }}
                  onClick={() => addQuestion("comprehension")}
                >
                  Add Comprehension
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

function QuestionTypeCard({ title, description, onClick }) {
  return (
    <Card
      onClick={onClick}
      sx={{
        p: 2,
        mb: 2,
        cursor: "pointer",
        "&:hover": { bgcolor: "action.hover" },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            bgcolor: "primary.main",
            color: "#fff",
            borderRadius: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AddIcon fontSize="small" />
        </Box>
        <Box>
          <Typography variant="subtitle2">{title}</Typography>
          <Typography variant="caption" color="text.secondary">
            {description}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}

function QuestionEditor({ question, onUpdate, onDelete }) {
  const handleChange = (field, value) => {
    onUpdate({ ...question, [field]: value });
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Edit Question
      </Typography>
      <TextField
        label="Question Title"
        fullWidth
        sx={{ mb: 2 }}
        value={question.title}
        onChange={(e) => handleChange("title", e.target.value)}
      />
      <TextField
        label="Description"
        fullWidth
        multiline
        rows={3}
        sx={{ mb: 2 }}
        value={question.description}
        onChange={(e) => handleChange("description", e.target.value)}
      />
      <Divider sx={{ my: 2 }} />
      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
        <Button
          variant="contained"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={onDelete}
        >
          Delete
        </Button>
        <Typography variant="caption" color="text.secondary">
          Type: {question.type}
        </Typography>
      </Box>
    </Box>
  );
}

function FormPreview({ formData }) {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {formData.title}
      </Typography>
      {formData.headerImage && (
        <Box sx={{ mb: 2 }}>
          <img
            src={formData.headerImage}
            alt="Header"
            style={{ width: "100%", borderRadius: 8 }}
          />
        </Box>
      )}
      {formData.description && (
        <Typography variant="body1" gutterBottom>
          {formData.description}
        </Typography>
      )}
      {formData.questions.map((q, i) => (
        <Card key={q.id} sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle1">
              {i + 1}. {q.title}
            </Typography>
            {q.description && (
              <Typography variant="body2" color="text.secondary">
                {q.description}
              </Typography>
            )}
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
