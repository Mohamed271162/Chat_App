import { Router } from 'express'
const router = Router()
import * as ac from './user.controller.js'
import { isAuth } from '../../middleware/auth.js'
import { asyncHandler } from '../../utils/errorhandling.js'


router.post('/signup', asyncHandler(ac.signUp))

router.post('/login', asyncHandler(ac.logIn))
router.get('/list', isAuth(),asyncHandler(ac.userList))


export default router