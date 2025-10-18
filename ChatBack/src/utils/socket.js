import { Server } from 'socket.io'

let io

export const initIo = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*',
    },
  })

  io.on('connection', (socket) => {
    console.log(' User connected:', socket.id)

    socket.on('register', (userId) => {
      console.log('User registered:', userId)
    })

    socket.on('disconnect', () => {
      console.log(' User disconnected:', socket.id)
    })
  })

  return io
}

export const getIo = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!')
  }
  return io
}
