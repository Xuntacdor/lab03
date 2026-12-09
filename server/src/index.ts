import 'dotenv/config'
import { app } from './app'
import { assertRequiredEnv, config } from './config'

assertRequiredEnv()

app.listen(config.port, () => {
  console.log(`Campus Cart API listening on http://localhost:${config.port}`)
})
