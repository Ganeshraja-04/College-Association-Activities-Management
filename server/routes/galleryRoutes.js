const express = require("express");

const {
  addPhoto,
  getPhotos,
  updatePhoto,
  deletePhoto,
} = require("../controllers/galleryController");

const upload = require("../middleware/upload");

const router = express.Router();

router.post("/", upload.single("photo"), addPhoto);

router.get("/", getPhotos);

router.put("/:id", updatePhoto);

router.delete("/:id", deletePhoto);

module.exports = router;