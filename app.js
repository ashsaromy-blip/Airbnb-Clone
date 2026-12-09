const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);
const DB_PATH = "mongodb://ashsaromy_db_user:vKiLMxPoJ1oDij00@ac-jqpghob-shard-00-00.1fpfsys.mongodb.net:27017,ac-jqpghob-shard-00-01.1fpfsys.mongodb.net:27017,ac-jqpghob-shard-00-02.1fpfsys.mongodb.net:27017/?tls=true&replicaSet=atlas-f7rjc8-shard-0&authSource=admin";
const {default: mongoose } = require('mongoose');


const storeRouter = require('./routes/storeRouter');
const houseRouter = require('./routes/hostRouter');
const authRouter = require('./routes/authRouter');
const rootDir = require('./utils/pathUtil');
const errorController = require('./controllers/errorsControlle');






const app = express();

//temporary
app.use((req, res, next) => {
  console.log("Incoming request:", req.method, req.url);
  next();
});


// EJS configuration
app.set('view engine', 'ejs');
app.set('views', 'views');

const store = new MongoDBStore({
  uri: DB_PATH,
  collection:'sessions'
});

app.use(session({
  secret: 'Complete coding secret',
  resave: false,
  saveUninitialized: false,
  store: store,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: false,
    sameSite: 'lax'
  }
}));


app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(rootDir, 'public')));

app.use("/uploads", express.static(path.join(rootDir, 'uploads')));
app.use("/host/uploads", express.static(path.join(rootDir, 'uploads')));
app.use("/homes/uploads", express.static(path.join(rootDir, 'uploads')));





app.use((req, res, next) => {
  res.locals.isLoggedIn = req.session.isLoggedIn || false;
  res.locals.user = req.session.user;
  res.locals.currentPage = '';

  console.log('Navbar login:', res.locals.isLoggedIn);
  console.log('Navbar user:', res.locals.user);

  next();
});

// Routes
app.use(storeRouter);
app.use("/host",(req,res,next) => {    //middleware
if(req.session.isLoggedIn) {                         //will not be able to acces the next page without login by url
  next();
} else {
    return res.redirect("/login");
}
});

app.use('/host', houseRouter);
app.use(authRouter);



// 404 handler — must be last
app.use(errorController.pageNotFound);

const PORT = 3000;


mongoose.connect(DB_PATH). then(() =>{
console.log("Connected to MongoDB");
app.listen(PORT, () => {
  console.log('Server running at http://localhost:3000');
});
}).catch((err) => { 
  console.log("Error while connecting to MongoDB", err);
});