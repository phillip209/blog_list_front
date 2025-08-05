const bcrypt = require('bcrypt')
const usersRouter = require('express').Router()
const User = require('../models/user')
const jwt = require('jsonwebtoken')

usersRouter.get('/', async (request, response) => {
  const users = await User
    .find({}).populate('blogs', { title: 1, author: 1, url: 1, likes: 1 })
  response.json(users)
})

// Solo admin puede crear usuarios
usersRouter.post('/', async (request, response) => {
  const authorization = request.get('authorization')
  let token = null
  if (authorization && authorization.startsWith('Bearer ')) {
    token = authorization.replace('Bearer ', '')
  }

  let decodedToken
  try {
    decodedToken = jwt.verify(token, process.env.SECRET)
  } catch {
    return response.status(401).json({ error: 'token missing or invalid' })
  }

  if (!decodedToken || decodedToken.role !== 'admin') {
    return response.status(403).json({ error: 'only admins can create users' })
  }

  const { username, name, password, role } = request.body

  if (!password || password.length < 3) {
    return response.status(400).json({ error: 'password must be at least 3 characters long' })
  }

  const saltRounds = 10
  const passwordHash = await bcrypt.hash(password, saltRounds)

  const user = new User({
    username,
    name,
    passwordHash,
    role: role === 'admin' ? 'admin' : 'user'
  })

  const savedUser = await user.save()
  response.status(201).json(savedUser)
})

// Endpoint para calificar usuarios
usersRouter.post('/:id/rate', async (request, response) => {
  const { rating } = request.body
  const user = await User.findById(request.params.id)
  if (!user) {
    return response.status(404).json({ error: 'user not found' })
  }
  user.ratings.push(rating)
  user.updateCategory()
  await user.save()
  response.json({ category: user.category, ratings: user.ratings })
})

module.exports = usersRouter