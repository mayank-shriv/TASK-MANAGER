const tasks = require("../data/tasks");

// GET - All Tasks (filter → sort → paginate)
const filterTitleAndComplete = (req, res) => {
  res.set("API-Version", req.apiVersion);
  const apiKey = req.get("x-api-key");
  if (apiKey !== "backend123") {
    return res.status(401).json({
        success: false,
        message: "Invalid API Key"
    });
  }
  const { title, completed, sort, order, fields } = req.query;
  
  const page = Math.max(1, Number(req.query.page) || 1); // Fix: Prevent negative/zero pages
  const limit = Math.max(1, Number(req.query.limit) || 10); // Fix: Prevent negative/zero limits

  let result = [...tasks];

  // 1. Filter by completed (if provided)
  if (completed !== undefined) {
    if (completed !== "true" && completed !== "false") {
      return res.status(400).json({
        success: false,
        message: "completed must be 'true' or 'false'",
      });
    }
    const isCompleted = completed === "true";
    result = result.filter((task) => task.completed === isCompleted);
  }

  // 2. Filter by title (if provided)
  if (title) {
    if (title.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Title must be at least 3 characters",
      });
    }
    result = result.filter((task) =>
      task.title.toLowerCase().includes(title.toLowerCase())
    );
  }

  // 3. No results after filtering
  if ((title || completed !== undefined) && result.length === 0) {
    return res.status(404).json({
      success: false,
      message: "No matching tasks found",
    });
  }

  // 4. Sort (if requested)
  if (sort === "id" && order === "desc") {
    result.sort((a, b) => b.id - a.id);
  }
  // fields
  const resultfield = [];
  let selectedFields = [];
  if (fields) {
     selectedFields = fields.split(",");
}
  for (const task of result){
    const newObj = {};
  for (const selectedField of selectedFields){
    if (selectedField in task) {
      newObj[selectedField] = task[selectedField];
  }
  }
  resultfield.push(newObj);
  }
  if(fields){result = resultfield;}
  
  
  // 5. Paginate (always last)
  const startIndex = (page - 1) * limit;
  const paginatedTasks = result.slice(startIndex, startIndex + limit);
   
  return res.status(200).json({
    success: true,
    count: result.length,
    tasks: paginatedTasks,
  });
};

// PATCH - Update only completed property
const updateTaskPropertyByTakingId = (req, res) => {
  const id = Number(req.params.id); // Here we will get a string from req.params.id that why we are using Number conversion

  if (isNaN(id)) { // to check the value is not a number
    return res.status(400).json({
      success: false,
      message: "Invalid task id",
    });
  }

  const { completed } = req.body;

  if (typeof completed !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "completed must be true or false",
    });
  }

  const task = tasks.find((task) => task.id === id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: `Task with id ${id} not found`,
    });
  }

  task.completed = completed;

  return res.status(200).json({
    success: true,
    message: "Task property updated successfully",
    task,
  });
};

// POST - Create new Task this http method is not idempotent
const createTask = (req, res) => {
  const apiKey = req.get("x-api-key");
  if (apiKey !== "backend123") {
    return res.status(401).json({
        success: false,
        message: "Invalid API Key"
    });
}
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({
      success: false,
      message: "Title is required",
    });
  }

  if (typeof title !== "string") {
    return res.status(400).json({
      success: false,
      message: "Title must be a string",
    });
  }

  if (title.length < 3 || title.length > 100) {
    return res.status(400).json({
      success: false,
      message: "Title must be between 3 and 100 characters",
    });
  }

  // Fix: Generate a robust ID to avoid duplicates if previous tasks were deleted
  const newId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;

  const newTask = {
    id: newId,
    title,
    completed: false,
  };

  tasks.push(newTask);

  return res.status(201).json({
    success: true,
    message: "Task created successfully",
    task: newTask,
  });


};


// GET - Single Task
const getTaskById = (req, res) => {
  const id = Number(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task id",
    });
  }

  const task = tasks.find((task) => task.id === id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }

  return res.status(200).json({
    success: true,
    task,
  });
};

// DELETE - Remove Task

const deleteTaskByIds = (req, res) => {
  const { ids } = req.body;

  // Check if ids is an array
  if (!Array.isArray(ids)) {
    return res.status(400).json({
      success: false,
      message: "ids must be an array",
    });
  }

  // Check if array is empty
  if (ids.length === 0) {
    return res.status(400).json({
      success: false,
      message: "ids array cannot be empty",
    });
  }

  // Validate ids and check existence
  for (const id of ids) {
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid task id: ${id}`,
      });
    }

    const task = tasks.find(task => task.id === id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: `Task with id ${id} not found`,
      });
    }
  }

  // Delete tasks
  for (let i = tasks.length - 1; i >= 0; i--) {
    if (ids.includes(tasks[i].id)) {
      tasks.splice(i, 1);
    }
  }

  return res.status(200).json({
    success: true,
    message: "Tasks deleted successfully",
    tasks,
  });
};

// PUT - Replace Task, we used put to update the task
const updateTaskByIds = (req, res) => {
  const { tasks: updatedTasks } = req.body;

  if (!Array.isArray(updatedTasks)) {
    return res.status(400).json({
      success: false,
      message: "tasks must be an array",
    });
  }

  for (const updatedTask of updatedTasks) {

    // Validate id
    if (isNaN(updatedTask.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task id",
      });
    }

    // Validate title
    if (typeof updatedTask.title !== "string") {
      return res.status(400).json({
        success: false,
        message: "Title must be a string",
      });
    }

    if (updatedTask.title.length < 3 || updatedTask.title.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Title must be between 3 and 100 characters",
      });
    }

    // Validate completed
    if (typeof updatedTask.completed !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "completed must be true or false",
      });
    }

    // Find task
    const task = tasks.find(t => t.id === updatedTask.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: `Task with id ${updatedTask.id} not found`,
      });
    }

    // Update
    task.title = updatedTask.title;
    task.completed = updatedTask.completed;
  }

  return res.status(200).json({
    success: true,
    message: "Tasks updated successfully",
    tasks,
  });
};
module.exports = {
  getTaskById,
  createTask,
  deleteTaskByIds,
  updateTaskByIds,
  updateTaskPropertyByTakingId,
  filterTitleAndComplete,
};