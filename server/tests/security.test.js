import test from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import { api, account, demo } from './helpers/api.js'
test('unauthenticated, expired and fan sessions cannot simulate',async () => {
  const route = demo + '/simulate'
  await api.post(route).expect(401)
  const token = jwt.sign({sub:'123'},process.env.JWT_SECRET,{expiresIn:-1})
  await api.post(route).set('Authorization','Bearer '+token).expect(401)
  await api.post(route).set('Authorization',await account()).expect(403)
  await api.post('/api/auth/signup').send({email:'invalid'}).expect(400)
  await api.get('/.env').expect(404)
})
