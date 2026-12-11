import { useContext, useState } from 'react';
import { SurveyContext } from '../SurveyContext';
import { QUESTION_TYPES } from '../surveyReducer';
import styles from '../StudentWork.module.css';

// Question Item Component
export function QuestionItem({ question }) {
  const { state, dispatch } = useContext(SurveyContext);

  const [workingText, setWorkingText] = useState(question.question);
  const [editingOptionIndex, setEditingOptionIndex] = useState(null);
  const [workingOptionText, setWorkingOptionText] = useState('');
  const [newOption, setNewOption] = useState('');

  const isEditing = state.ui.editingQuestionId === question.id;

  // Helper function to convert type to title case
  const formatQuestionType = (type) => {
    return type
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  };

  // Edit or cancel editing a question
  const handleEdit = () => {
    if (isEditing) {
      dispatch({
        type: 'SET_EDITING_QUESTION',
        payload: { questionId: null },
      });
    } else {
      setWorkingText(question.question);

      dispatch({
        type: 'SET_EDITING_QUESTION',
        payload: { questionId: question.id },
      });
    }
  };

  // Save updated question text
  const handleSave = () => {
    if (!workingText.trim()) return;

    dispatch({
      type: 'UPDATE_QUESTION_TEXT',
      payload: {
        id: question.id,
        newText: workingText.trim(),
      },
    });

    dispatch({
      type: 'SET_EDITING_QUESTION',
      payload: { questionId: null },
    });
  };

  // Delete a question after confirmation
  const handleDelete = () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this question?'
    );

    if (confirmed) {
      dispatch({
        type: 'DELETE_QUESTION',
        payload: { id: question.id },
      });
    }
  };

  // Start editing an answer option
  const handleEditOption = (index) => {
    setEditingOptionIndex(index);
    setWorkingOptionText(question.options[index]);
  };

  // Save an updated answer option
  const handleSaveOption = (index) => {
    if (!workingOptionText.trim()) return;

    dispatch({
      type: 'UPDATE_OPTION_TEXT',
      payload: {
        questionId: question.id,
        optionIndex: index,
        newText: workingOptionText.trim(),
      },
    });

    setEditingOptionIndex(null);
    setWorkingOptionText('');
  };

  // Cancel editing an answer option
  const handleCancelOption = () => {
    setEditingOptionIndex(null);
    setWorkingOptionText('');
  };

  // Delete an answer option
  const handleDeleteOption = (index) => {
    dispatch({
      type: 'DELETE_OPTION_FROM_QUESTION',
      payload: {
        questionId: question.id,
        optionIndex: index,
      },
    });

    if (editingOptionIndex === index) {
      handleCancelOption();
    } else if (editingOptionIndex !== null && editingOptionIndex > index) {
      setEditingOptionIndex(editingOptionIndex - 1);
    }
  };

  // Add a new answer option
  const handleAddOption = () => {
    if (!newOption.trim()) return;

    dispatch({
      type: 'ADD_OPTION_TO_QUESTION',
      payload: {
        questionId: question.id,
        optionText: newOption.trim(),
      },
    });

    setNewOption('');
  };

  return (
    <div className={styles['question-item']}>
      <div className={styles['question-header']}>
        <span className={styles['question-type']}>
          Question Type: {formatQuestionType(question.type)}
        </span>

        <div className={styles['question-actions']}>
          <button className={styles['edit-btn']} onClick={handleEdit}>
            {isEditing ? 'Cancel' : 'Edit'}
          </button>

          <button className={styles['delete-btn']} onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      {/* Question editing form */}
      {isEditing ? (
        <div className={styles['question-content']}>
          <textarea
            value={workingText}
            onChange={(e) => setWorkingText(e.target.value)}
            className={styles['question-input']}
            rows={3}
          />

          <div className={styles['dialog-actions']}>
            <button
              className={styles['save-btn']}
              onClick={handleSave}
              disabled={!workingText.trim()}
            >
              Save
            </button>

            <button className={styles['cancel-btn']} onClick={handleEdit}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className={styles['question-content']}>
          <h3>{question.question}</h3>
        </div>
      )}

      {/* Multiple-choice option editing */}
      {question.type === QUESTION_TYPES.MULTIPLE_CHOICE && (
        <div className={styles['options-section']}>
          <h4>Answer Options:</h4>

          <ul>
            {question.options.map((option, index) => (
              <li key={index} className={styles['option-item']}>
                {editingOptionIndex === index ? (
                  <>
                    <input
                      type="text"
                      value={workingOptionText}
                      onChange={(e) => setWorkingOptionText(e.target.value)}
                      className={styles['option-input']}
                    />

                    <button
                      className={styles['save-btn']}
                      onClick={() => handleSaveOption(index)}
                      disabled={!workingOptionText.trim()}
                    >
                      Save
                    </button>

                    <button
                      className={styles['cancel-btn']}
                      onClick={handleCancelOption}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span className={styles['option-text']}>{option}</span>

                    <button
                      className={styles['edit-btn']}
                      onClick={() => handleEditOption(index)}
                    >
                      Edit
                    </button>

                    <button
                      className={styles['remove-option-btn']}
                      onClick={() => handleDeleteOption(index)}
                      disabled={question.options.length <= 2}
                      title={
                        question.options.length <= 2
                          ? 'At least two options are required'
                          : 'Delete option'
                      }
                    >
                      Delete
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>

          {/* Add a new answer option */}
          <div className={styles['add-option-row']}>
            <input
              type="text"
              value={newOption}
              onChange={(e) => setNewOption(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddOption();
                }
              }}
              placeholder="Add new option..."
              className={styles['option-input']}
            />

            <button
              type="button"
              onClick={handleAddOption}
              disabled={!newOption.trim()}
              className={styles['add-option-btn']}
            >
              + Add Option
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
