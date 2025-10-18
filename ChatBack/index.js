import express from 'express'
import cors from 'cors'
import { connectionDB } from './DB/connection.js'
import { config } from 'dotenv'
import path from 'path'
import { initIo } from './src/utils/socket.js'
import { Server } from 'socket.io'

import userRouter from './src/modules/user/user.route.js'
import chatRouter from './src/modules/chat/chat.route.js'



config({ path: path.resolve('./config/config.env') })
connectionDB()

const app = express()
const port = 3000
const globalResponse = (err, req, res, next) => {
    if (err) {
        return res.status(err['cause'] || 500).json({ message: err.message })
    }
}

app.use(cors())
app.use(express.json())


app.get("/", (req, res) => {
    res.json({
        message: "Chat API is running!",
        timestamp: new Date().toISOString(),
        database:
            connectionDB(),
        environment: process.env.NODE_ENV,
    });
});


app.use('/auth', userRouter)
app.use('/chat', chatRouter)
app.use(globalResponse)



const server = app.listen(port, () => {
    console.log(`Server is running on port ${port}`)

})
initIo(server)