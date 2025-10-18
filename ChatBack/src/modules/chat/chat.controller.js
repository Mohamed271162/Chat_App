import { chatModel } from "../../../DB/models/chat.model.js"
import { userModel } from "../../../DB/models/user.model.js"
import { getIo } from "../../utils/socket.js"

export const sendMessage = async (req, res, next) => {
  const { message, destId } = req.body
  console.log(req.body)
  console.log(req.authUser)

  const userExist = await userModel.findById(destId)
  if (!userExist) {
    return next(new Error('User not found', { cause: 404 }))
  }

  const chat = await chatModel.findOne({
    $or: [
      { POne: req.authUser._id, PTwo: destId },
      { POne: destId, PTwo: req.authUser._id },
    ]
  }).populate([
    { path: 'POne' },
    { path: 'PTwo' }
  ])

  if (!chat) {
    const newChat = await chatModel.create({
      POne: req.authUser._id,
      PTwo: destId,
      messages: [
        {
          From: req.authUser._id,
          To: destId,
          message
        }
      ]
    })

    if (userExist.socketId) {
      getIo().to(userExist.socketId).emit('receiveMessage', { 
        message, 
        from: req.authUser._id 
      })
    } else {
      console.log('User is offline, no socketId found')
    }

    return res.status(201).json({ message: 'Done', chat: newChat })
  }

  chat.messages.push({
    From: req.authUser._id,
    To: destId,
    message
  })

  await chat.save()

  if (userExist.socketId) {
    getIo().to(userExist.socketId).emit('receiveMessage', { 
      message, 
      From: req.authUser._id 
    })
  } else {
    console.log('User is offline, no socketId found')
  }

  return res.status(201).json({ message: 'Done', chat })
}



export const getChatMessages = async (req, res, next) => {
    const { destId } = req.params

    const chat = await chatModel.findOne({
        $or: [
            { POne: req.authUser._id, PTwo: destId },
            { POne: destId, PTwo: req.authUser._id },
        ]
    }).populate([{
        path: 'POne',
    }, {
        path: 'PTwo',
    }])

    return res.status(200).json({ message: 'Done', chat })

}