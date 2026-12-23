import { Router } from 'express'
import { login, signup } from '../controllers/authController.js'
import { authReady } from '../middleware/authMiddleware.js'

export const authRoutes = Router()
authRoutes.post('/signup', authReady, signup)
authRoutes.post('/login', authReady, login)
