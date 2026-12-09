const mongoose = require('mongoose');
const User = require('./user');


const homeSchema=  mongoose.Schema({
houseName: {type: String, required: true},
price: {type: Number, required: true},
location:  {type: String, required: true},
rating:  {type: Number, required: true},
photo: String,
photoUrl: String,
description: String
});

homeSchema.pre('findOneAndDelete', async function() {
  const homeId = this.getQuery()["_id"];

  await User.updateMany(
    { favourites: homeId },
    { $pull: { favourites: homeId } }
  );
});

module.exports = mongoose.model('Home', homeSchema);



