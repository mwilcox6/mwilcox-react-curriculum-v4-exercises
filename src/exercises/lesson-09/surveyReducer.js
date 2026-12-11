// Helper function to generate unique IDs
export const generateId = () =>
  `q${Date.now()}${Math.random().toString(36).substring(2, 11)}`;

// Question type constants
export const QUESTION_TYPES = {
  TEXT: 'text',
  MULTIPLE_CHOICE: 'multiple-choice',
  YES_NO: 'yes-no',
  RATING: 'rating',
};

// Question type display labels
export const QUESTION_TYPE_LABELS = {
  [QUESTION_TYPES.TEXT]: 'Text Question',
  [QUESTION_TYPES.MULTIPLE_CHOICE]: 'Multiple Choice',
  [QUESTION_TYPES.YES_NO]: 'Yes/No',
  [QUESTION_TYPES.RATING]: 'Rating',
};

// Default question options for multiple choice
export const DEFAULT_MULTIPLE_CHOICE_OPTIONS = ['Option A'];

// Factory function to create new questions
const createNewQuestion = (payload, questionsLength) => ({
  id: generateId(),
  type: payload.type || QUESTION_TYPES.TEXT,
  question: payload.question || 'New Question',
  required: true,
  order: questionsLength,
  options:
    payload.options ||
    (payload.type === QUESTION_TYPES.MULTIPLE_CHOICE
      ? DEFAULT_MULTIPLE_CHOICE_OPTIONS
      : []),
});

export function surveyReducer(state, action) {
  switch (action.type) {
    // ===== MVP ACTIONS =====

    case 'ADD_QUESTION':
      return {
        ...state,
        questions: [
          ...state.questions,
          createNewQuestion(action.payload, state.questions.length),
        ],
        survey: {
          ...state.survey,
          lastModified: new Date().toISOString().split('T')[0],
        },
      };

    case 'ADD_OPTION':
      return {
        ...state,
        questions: state.questions.map((q) =>
          q.id === action.payload.questionId
            ? { ...q, options: [...q.options, action.payload.option] }
            : q
        ),
      };

    case 'SET_EDITING_QUESTION':
      return {
        ...state,
        ui: {
          ...state.ui,
          editingQuestionId: action.payload.questionId,
        },
      };

    case 'UPDATE_SURVEY_TITLE':
      return {
        ...state,
        survey: {
          ...state.survey,
          title: action.payload.title,
          lastModified: new Date().toISOString().split('T')[0],
        },
      };

    case 'TOGGLE_PREVIEW_MODE':
      return {
        ...state,
        ui: {
          ...state.ui,
          isPreviewMode: !state.ui.isPreviewMode,
          editingQuestionId: null,
        },
      };

    // ===== STUDENT IMPLEMENTATION TASKS =====

    // Update question text
    case 'UPDATE_QUESTION_TEXT':
      return {
        ...state,
        questions: state.questions.map((question) =>
          question.id === action.payload.id
            ? { ...question, question: action.payload.newText }
            : question
        ),
      };

    // Delete a question and clear editing state if necessary
    case 'DELETE_QUESTION':
      return {
        ...state,
        questions: state.questions.filter(
          (question) => question.id !== action.payload.id
        ),
        ui: {
          ...state.ui,
          editingQuestionId:
            state.ui.editingQuestionId === action.payload.id
              ? null
              : state.ui.editingQuestionId,
        },
      };

    // Add an option to a multiple-choice question
    case 'ADD_OPTION_TO_QUESTION':
      return {
        ...state,
        questions: state.questions.map((question) =>
          question.id === action.payload.questionId &&
          question.type === QUESTION_TYPES.MULTIPLE_CHOICE
            ? {
                ...question,
                options: [...question.options, action.payload.optionText],
              }
            : question
        ),
      };

    // Update an existing multiple-choice option
    case 'UPDATE_OPTION_TEXT':
      return {
        ...state,
        questions: state.questions.map((question) =>
          question.id === action.payload.questionId &&
          question.type === QUESTION_TYPES.MULTIPLE_CHOICE &&
          action.payload.optionIndex >= 0 &&
          action.payload.optionIndex < question.options.length
            ? {
                ...question,
                options: question.options.map((option, index) =>
                  index === action.payload.optionIndex
                    ? action.payload.newText
                    : option
                ),
              }
            : question
        ),
      };

    // Delete an option, keeping at least two options
    case 'DELETE_OPTION_FROM_QUESTION':
      return {
        ...state,
        questions: state.questions.map((question) =>
          question.id === action.payload.questionId &&
          question.type === QUESTION_TYPES.MULTIPLE_CHOICE &&
          question.options.length > 2
            ? {
                ...question,
                options: question.options.filter(
                  (_, index) => index !== action.payload.optionIndex
                ),
              }
            : question
        ),
      };

    default:
      return state;
  }
}
