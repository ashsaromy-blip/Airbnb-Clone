const express = require('express');

const hostRouter = express.Router();
const hostController = require('../controllers/hostController');

const multer = require('multer');


const randomString = (length) => {
  const characters = "abcdefghijklmnopqrstuvwxyz";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, randomString(10) + "-" + file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/png") || file.mimetype === "image/jpg" || file.mimetype === "image/jpeg" ){
    cb(null, true);
  } else {
    cb(new Error("Invalid file type"), false);
  } 
};

const upload = multer({ storage , fileFilter});

hostRouter.get('/add-home', hostController.getAddHome);

hostRouter.post(
  '/add-home',
  upload.single('photo'),
  hostController.postAddHome
);

hostRouter.get('/host-home-list', hostController.getHostHomes);

hostRouter.get('/edit-home/:homeId', hostController.getEditHome);
hostRouter.post(
  '/edit-home',
  upload.single('photo'),
  hostController.postEditHome
);

hostRouter.post('/delete-home/:homeId', hostController.postDeleteHome);

module.exports = hostRouter;