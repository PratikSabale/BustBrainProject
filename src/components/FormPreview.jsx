import { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Typography,
  TextField,
  TextareaAutosize,
  Paper,
  Grid,
} from "@mui/material";

export default function FormPreview({ formData }) {
  const [responses, setResponses] = useState({});

  const updateResponse = (questionId, response) => {
    setResponses((prev) => ({ ...prev, [questionId]: response }));
  };

  const submitForm = () => {
    console.log("Form responses:", responses);
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", p: 3 }}>
      <Box sx={{ textAlign: "center", mb: 6 }}>
        {formData.headerImage && (
          <Box sx={{ mb: 3 }}>
            <Box
              component="img"
              src={formData.headerImage}
              alt="Form header"
              sx={{
                width: "100%",
                height: 250,
                objectFit: "cover",
                borderRadius: 2,
              }}
            />
          </Box>
        )}
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          {formData.title}
        </Typography>
        {formData.description && (
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 600, mx: "auto" }}
          >
            {formData.description}
          </Typography>
        )}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {formData.questions.map((question, index) => (
          <QuestionPreview
            key={question.id}
            question={question}
            index={index}
            response={responses[question.id]}
            onResponseChange={(response) =>
              updateResponse(question.id, response)
            }
          />
        ))}
      </Box>

      <Box sx={{ textAlign: "center", mt: 6 }}>
        <Button
          variant="contained"
          size="large"
          sx={{ px: 4 }}
          onClick={submitForm}
        >
          Submit Form
        </Button>
      </Box>
    </Box>
  );
}

function QuestionPreview({ question, index, response, onResponseChange }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {index + 1}. {question.title}
          {question.required && (
            <Typography component="span" color="error" sx={{ ml: 0.5 }}>
              *
            </Typography>
          )}
        </Typography>

        {question.description && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {question.description}
          </Typography>
        )}

        {question.image && (
          <Box
            component="img"
            src={question.image}
            alt="Question"
            sx={{
              borderRadius: 1,
              maxWidth: 400,
              mt: 2,
              mb: 2,
            }}
          />
        )}

        {question.type === "categorize" && (
          <CategorizePreview
            options={question.options}
            response={response}
            onResponseChange={onResponseChange}
          />
        )}

        {question.type === "cloze" && (
          <ClozePreview
            options={question.options}
            response={response}
            onResponseChange={onResponseChange}
          />
        )}

        {question.type === "comprehension" && (
          <ComprehensionPreview
            options={question.options}
            response={response}
            onResponseChange={onResponseChange}
          />
        )}
      </CardContent>
    </Card>
  );
}

function CategorizePreview({ options, response, onResponseChange }) {
  const [draggedItem, setDraggedItem] = useState(null);
  const categorizedItems = response || {};

  const handleDragStart = (item) => {
    setDraggedItem(item);
  };

  const handleDrop = (e, category) => {
    e.preventDefault();
    if (draggedItem) {
      const newItems = { ...categorizedItems };

      Object.keys(newItems).forEach((cat) => {
        newItems[cat] = newItems[cat]?.filter((i) => i !== draggedItem) || [];
      });

      if (!newItems[category]) {
        newItems[category] = [];
      }
      newItems[category].push(draggedItem);

      onResponseChange(newItems);
      setDraggedItem(null);
    }
  };

  const uncategorizedItems = options.items.filter(
    (item) =>
      !Object.values(categorizedItems).some((catItems) =>
        catItems?.includes(item)
      )
  );

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
      }}
    >
      <Box>
        <Typography variant="subtitle1" gutterBottom>
          Items to Categorize
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {uncategorizedItems.map((item) => (
            <Paper
              key={item}
              draggable
              onDragStart={() => handleDragStart(item)}
              sx={{
                px: 2,
                py: 1,
                bgcolor: "primary.light",
                border: "1px solid",
                borderColor: "primary.main",
                borderRadius: 1,
                cursor: "move",
              }}
            >
              {item}
            </Paper>
          ))}
        </Box>
      </Box>

      {/* Categories */}
      <Grid container spacing={2}>
        {options.categories.map((category) => (
          <Grid item xs={12} md={6} key={category}>
            <Paper
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, category)}
              sx={{
                minHeight: 100,
                p: 2,
                border: "2px dashed",
                borderColor: "divider",
                borderRadius: 1,
                bgcolor: "background.default",
              }}
            >
              <Typography variant="subtitle2" gutterBottom>
                {category}
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {(categorizedItems[category] || []).map((item, idx) => (
                  <Paper
                    key={idx}
                    sx={{
                      px: 2,
                      py: 1,
                      bgcolor: "primary.light",
                      border: "1px solid",
                      borderColor: "primary.main",
                      borderRadius: 1,
                    }}
                  >
                    {item}
                  </Paper>
                ))}
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

function ClozePreview({ options, response, onResponseChange }) {
  const blanks = options.text.split("_____");
  const responses = response || {};

  const updateBlankResponse = (index, value) => {
    onResponseChange({ ...responses, [index]: value });
  };

  return (
    <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
      {blanks.map((part, index) => (
        <span key={index}>
          {part}
          {index < blanks.length - 1 && (
            <TextField
              value={responses[index] || ""}
              onChange={(e) => updateBlankResponse(index, e.target.value)}
              size="small"
              sx={{
                mx: 1,
                width: 120,
              }}
              placeholder="___"
            />
          )}
        </span>
      ))}
    </Typography>
  );
}

function ComprehensionPreview({ options, response, onResponseChange }) {
  const responses = response || {};

  const updateQuestionResponse = (qid, answer) => {
    onResponseChange({ ...responses, [qid]: answer });
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Passage */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Reading Passage
        </Typography>
        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
          {options.passage}
        </Typography>
      </Paper>

      {/* Questions */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography variant="subtitle1">Questions</Typography>
        {options.questions.map((question, index) => (
          <Box key={question.id}>
            <Typography variant="body2" fontWeight={500} gutterBottom>
              {index + 1}. {question.question}
            </Typography>
            {question.type === "short-answer" ? (
              <TextareaAutosize
                minRows={3}
                placeholder="Enter your answer..."
                style={{ width: "100%", padding: "8px" }}
                value={responses[question.id] || ""}
                onChange={(e) =>
                  updateQuestionResponse(question.id, e.target.value)
                }
              />
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {question.options?.map((option, idx) => (
                  <label key={idx} style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="radio"
                      name={question.id}
                      value={option}
                      checked={responses[question.id] === option}
                      onChange={(e) =>
                        updateQuestionResponse(question.id, e.target.value)
                      }
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </Box>
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
