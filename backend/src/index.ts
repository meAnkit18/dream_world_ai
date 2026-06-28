import express from 'express'
import http from 'http'
import path from 'path'
import { Server } from 'socket.io'
import cors from 'cors'
import { fileURLToPath } from 'url'
import { worldRoutes } from './routes/worldRoutes'
import { characterRoutes } from './routes/characterRoutes'
import { chatRoutes } from './routes/chatRoutes'
import { settingsRoutes } from './routes/settingsRoutes'
import { planRoutes } from './routes/planRoutes'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: '*' } })

app.use(cors())
app.use(express.json())

app.use('/api/worlds', worldRoutes)
app.use('/api/characters', characterRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/plans', planRoutes)
app.use('/api/images', express.static(path.resolve(__dirname, '..', '..', 'data', 'worlds')))

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`)
  socket.on('join_world', (worldId: string) => {
    socket.join(worldId)
  })
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

export { io }
