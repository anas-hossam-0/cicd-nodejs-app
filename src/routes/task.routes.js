const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const taskValidation = require('../middlewares/validators');
const validateRequest = require('../middlewares/validateRequest');

// Stats route (must be before :id routes)
router.get('/stats', taskController.getTaskStats);

router
  .route('/')
  .get(taskController.getAllTasks)
  .post(taskValidation.create, validateRequest, taskController.createTask);

router
  .route('/:id')
  .get(taskValidation.getById, validateRequest, taskController.getTaskById)
  .put(taskValidation.update, validateRequest, taskController.updateTask)
  .delete(taskValidation.delete, validateRequest, taskController.deleteTask);

module.exports = router;