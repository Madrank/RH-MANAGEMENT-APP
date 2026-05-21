import express from 'express'
import { ApolloServer } from 'apollo-server-express'
import cors from 'cors'
import { typeDefs } from './graphql/typeDefs.js'
import { resolvers } from './graphql/resolvers.js'

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 4000

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: ({ req }) => {
    const userId = req.headers['x-user-id'] || null
    return { userId }
  },
  formatError: (err) => ({ message: err.message, path: err.path }),
})

await server.start()
server.applyMiddleware({ app, path: '/graphql' })

app.listen(PORT, () => {
  console.log(`🚀 Serveur RH prêt sur http://localhost:${PORT}/graphql`)
})
