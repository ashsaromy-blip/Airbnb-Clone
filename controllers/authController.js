
const { check, validationResult } = require("express-validator");
const User = require("../models/user");
const bcrypt = require("bcryptjs");

exports.getLogin = (req, res, next) => {
  res.render("auth/login", {
    pageTitle: "Login",
    currentPage: "login",
    editing: false,
    isLoggedIn: false,
    errors: [],
    oldInput: {
      email: "",
      password: "",
    },
    user: {},
  });
};

exports.postSignup = [
  check("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required"),

  check("email")
    .isEmail()
    .withMessage("Enter a valid email")
    .normalizeEmail(),

  check("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),

  check("userType")
    .isIn(["guest", "host"])
    .withMessage("Invalid user type"),

  (req, res, next) => {
    const { firstName, lastName, email, password, userType } = req.body;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(422).render("auth/signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: errors.array().map((e) => e.msg),
        oldInput: { firstName, lastName, email, userType },
        user: {},
      });
    }

    bcrypt
      .hash(password, 12)
      .then((hashedPassword) => {
        const user = new User({
          firstName,
          lastName,
          email,
          password: hashedPassword,
          userType,
        });

        return user.save();
      })
      .then((savedUser) => {
        req.session.isLoggedIn = true;

        req.session.user = {
          _id: savedUser._id.toString(),
          firstName: savedUser.firstName,
          email: savedUser.email,
          userType: savedUser.userType,
        };

        req.session.save((err) => {
          if (err) {
            return next(err);
          }

          res.redirect("/");
        });
      })
      .catch((err) => {
        console.error(err);

        let errorMessage = "Something went wrong. Please try again.";

        if (err.code === 11000 && err.keyPattern?.email) {
          errorMessage = "This email is already registered. Please log in.";
        }

        return res.status(422).render("auth/signup", {
          pageTitle: "Signup",
          currentPage: "signup",
          isLoggedIn: false,
          errors: [errorMessage],
          oldInput: { firstName, lastName, email, userType },
          user: {},
        });
      });
  },
];

exports.getSignup = (req, res, next) => {
  res.render("auth/signup", {
    pageTitle: "Signup",
    currentPage: "signup",
    editing: false,
    isLoggedIn: false,
    errors: [],
    oldInput: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      userType: "",
    },
    user: {},
  });
};


exports.postLogin = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).render("auth/login", {
        pageTitle: "Login",
        currentPage: "login",
        isLoggedIn: false,
        errors: ["Invalid email or password."],
        oldInput: { email },
        user: {},
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).render("auth/login", {
        pageTitle: "Login",
        currentPage: "login",
        isLoggedIn: false,
        errors: ["Invalid email or password."],
        oldInput: { email },
        user: {},
      });
    }

    req.session.isLoggedIn = true;

    req.session.user = {
      _id: user._id.toString(),
      firstName: user.firstName,
      email: user.email,
      userType: user.userType,
    };

    req.session.save((err) => {
      if (err) {
        return next(err);
      }

      return res.redirect("/");
    });

  } catch (err) {
    console.error(err);
    return next(err);
  }
};

exports.postLogout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) {
      return next(err);
    }

    res.redirect("/login");
  });
};
