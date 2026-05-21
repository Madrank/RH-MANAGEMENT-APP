import Datastore from 'nedb-promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, '..', '..', 'data')

export const users = Datastore.create({ filename: path.join(dataDir, 'users.db'), autoload: true })
export const leaves = Datastore.create({ filename: path.join(dataDir, 'leaves.db'), autoload: true })
export const paySlips = Datastore.create({ filename: path.join(dataDir, 'payslips.db'), autoload: true })
export const reviews = Datastore.create({ filename: path.join(dataDir, 'reviews.db'), autoload: true })
export const onboardings = Datastore.create({ filename: path.join(dataDir, 'onboardings.db'), autoload: true })
export const badges = Datastore.create({ filename: path.join(dataDir, 'badges.db'), autoload: true })
