import test from 'node:test'
import assert from 'node:assert/strict'
import { api } from './helpers/api.js'
import { User } from '../src/models/User.js'
test('signup, normalized duplicate, login, wrong password, role injection', async () => {
  const body = {email:'New@example.org',name:'New',password:'demo-phrase',role:'admin'}
  const {body:session} = await api.post('/api/auth/signup').send(body).expect(201)
  assert.equal(session.user.role,'fan')
  assert.ok(session.token)
  assert.ok(!('passwordHash' in session.user))
  assert.notEqual((await User.findOne().select('+passwordHash')).passwordHash,body.password)
  body.email = body.email.toLowerCase()
  await api.post('/api/auth/signup').send(body).expect(409)
  await api.post('/api/auth/login').send({...body,password:'wrong-pass'}).expect(401)
  const login = await api.post('/api/auth/login').send(body).expect(200)
  assert.deepEqual(login.body.user,session.user)
  assert.ok(login.body.token)
})
