const { Pool } = require('pg')

const pool = new Pool({
  user: process.env.db_user,
  host: process.env.db_host,
  database: process.env.db_name,
  password: process.env.db_password,
  port: process.env.db_port,
})

exports.runQueryAsync = async (query) => {
  const client = await pool.connect()
  try {
    const result = await client.query(query)
    return result
  } finally {
    client.release()
  }
}

exports.runQueryWithValuesAsync = async (query, values) => {
  const client = await pool.connect()
  try {
    const result = await client.query(query, values)
    return result
  } finally {
    client.release()
  }
}

exports.runTransactionsAsync = async (queryArray, callback) => {
  let result = await new Promise((resolve, reject) => {
    (async () => {
      const client = await pool.connect()
  
      try {
        await client.query('BEGIN')
        for (let i = 0; i < queryArray.length; i++) {
          await client.query(queryArray[i])
        }
        await client.query('COMMIT')
        resolve(null, true)
      } catch (e) {
        await client.query('ROLLBACK')
        reject(e.stack, null)
        throw e
      } finally {
        client.release()
      }
    })().catch(e => {
      reject(e.stack, null)
    })
  })
  return result
}