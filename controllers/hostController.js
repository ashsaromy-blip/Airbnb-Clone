const Home = require("../models/home");
const fs = require("fs");
const path = require("path");

exports.getAddHome = (req, res, next) => {
  res.render("host/edit-home", {
    pageTitle: "Add Home to airbnb",
    currentPage: "addHome",
    editing: false,
    isLoggedIn: req.session.isLoggedIn,
    user: req.session.user,
  });
};

exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  const editing = req.query.editing === 'true';

   Home.findById(homeId).then(home => {
    if (!home) {
      console.log("Home not found for editing.");
      return res.redirect("/host/host-home-list");
    }

    console.log(homeId, editing, home);
    res.render("host/edit-home", {
      home: home,
      pageTitle: "Edit your Home",
      currentPage: "host-homes",
      editing: editing,
      isLoggedIn: req.session.isLoggedIn,
       user: req.session.user,
    });
  });
};

exports.getHostHomes = (req, res, next) => {
  Home.find()
    .then(registeredHomes => {
      console.log("HOST HOMES VIEW:", registeredHomes);

      res.render("host/host-home-list", {
        registeredHomes,
        pageTitle: "Host Homes List",
        currentPage: "host-homes",
        isLoggedIn: req.session.isLoggedIn,
         user: req.session.user,
      });
    })
    .catch(next);
};


exports.postAddHome = (req, res, next) => {
  const { houseName, price, location, rating, description } = req.body;
  console.log( { houseName, price, location, rating,  description } );
  console.log(req.file);
  console.log(req.body);
  console.log("Uploaded file:", req.file);

   if(!req.file) {
  return res.status(422).send("No image provided");
  }

const photo = `/uploads/${req.file.filename}`; // Store the path of the uploaded image

  const home = new Home({
    houseName,
    price: Number(price),
    location,
    rating: Number(rating),
    photo,
    description
  });

  home.save()
    .then(() => {
      console.log("Home saved successfully!");
      res.redirect("/host/host-home-list");
    })
    .catch(next);
};


exports.postEditHome = (req, res, next) => {
  const {
    _id,
    houseName,
    price,
    location,
    rating,
    description
  } = req.body;

  Home.findById(_id)
    .then(home => {
      if (!home) {
        return res.status(404).send("Home not found");
      }

      home.houseName = houseName;
      home.price = price;
      home.location = location;
      home.rating = rating;
      home.description = description;

   if (req.file) {
  if (home.photo && home.photo.startsWith("/uploads/")) {
    const oldPhotoPath = path.join(__dirname, "..", home.photo);

    fs.unlink(oldPhotoPath, (err) => {
      if (err) {
        console.error("Error deleting old photo:", err);
      }
    });
  }

  home.photo = `/uploads/${req.file.filename}`;
}

      return home.save();
    })
    .then(result => {
      if (result) {
        console.log("Home updated successfully");
        return res.redirect("/host/host-home-list");
      }
    })
    .catch(next);
};


exports.postDeleteHome = (req, res, next) => {
  const homeId = req.params.homeId;

  Home.findById(homeId)
    .then(home => {
      if (!home) {
        return res.status(404).send("Home not found");
      }

      if (home.photo && home.photo.startsWith("/uploads/")) {
        const photoPath = path.join(__dirname, "..", home.photo);

        fs.unlink(photoPath, (err) => {
          if (err) {
            console.error("Error deleting home photo:", err);
          }
        });
      }

      return Home.findByIdAndDelete(homeId);
    })
    .then(() => {
      res.redirect("/host/host-home-list");
    })
    .catch(next);
};