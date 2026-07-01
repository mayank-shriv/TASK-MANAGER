const express = require("express");

const router = express.Router();

const {
  getTaskById,
  createTask,
  deleteTaskByIds,
  updateTaskByIds,
  updateTaskPropertyByTakingId,
  filterTitleAndComplete,
} = require("../../controllers/taskController");

router.get("/", (req, res) => {
  req.apiVersion = "v1";
  filterTitleAndComplete(req, res);
});
router.get("/:id", getTaskById);
router.post("/", createTask);
router.delete("/", deleteTaskByIds);
router.put("/", updateTaskByIds);
router.patch("/:id", updateTaskPropertyByTakingId);

module.exports = router;