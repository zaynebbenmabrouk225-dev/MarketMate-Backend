const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Import your User model
const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  password: { type: String, required: true }
})) 

//  GET USER 
router.get('/get-user', async (req, res) => {
  const userId = req.query.id;
  if (!userId) return res.status(400).send({ message: 'User ID missing' });

  try {
    const user = await User.findById(userId).select('-password');
    if (!user) return res.status(404).send({ message: 'User not found' });
    res.status(200).json(user);
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: 'Server error' });
  }
});

// UPDATE USER
router.put('/update-user/:id', async (req, res) => {
  const userId = req.params.id;
  const { email, phone } = req.body;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { email, phone },
      { new: true }
    ).select('-password');

    if (!updatedUser) return res.status(404).send({ message: 'User not found' });

    res.status(200).json(updatedUser);
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: 'Server error' });
  }
});

module.exports = router;
