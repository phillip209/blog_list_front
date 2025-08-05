const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  name: String,
  passwordHash: String,
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  ratings: [{ type: Number }],
  category: { type: String, enum: ['alta', 'media', 'baja'], default: 'media' },
  blogs: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Blog'
    }
  ]
})

// Método para actualizar la categoría según el promedio de ratings
userSchema.methods.updateCategory = function () {
  if (!this.ratings || this.ratings.length === 0) {
    this.category = 'media'
    return
  }
  const avg = this.ratings.reduce((a, b) => a + b, 0) / this.ratings.length
  if (avg >= 4) this.category = 'alta'
  else if (avg >= 2.5) this.category = 'media'
  else this.category = 'baja'
}

const User = mongoose.model('User', userSchema)
module.exports = User