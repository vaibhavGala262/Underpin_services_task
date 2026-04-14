const express = require("express");
const controller = require("../controllers/tasksController");

const router = express.Router();

router.get("/", controller.listTasks);
router.get("/search", controller.searchTasks);
router.get("/:id", controller.getTask);
router.post("/", controller.createTask);
router.patch("/:id", controller.updateTask);
router.patch("/:id/complete", controller.completeTask);
router.patch("/:id/assign", controller.assignTask);
router.delete("/:id", controller.deleteTask);

module.exports = router;
