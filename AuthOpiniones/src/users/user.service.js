import { User, Role } from '../models/index.js'
import { hashPassword } from '../../helpers/hash-password.js'
import bcrypt from 'bcryptjs'

export const updateProfile = async (userId, data) => {
  const { name, username } = data

  const user = await User.findByPk(userId)
  if (!user) throw new Error('Usuario no encontrado')
  
  if (username) {
    const taken = await User.findOne({ where: { username } })
    if (taken && taken.id !== userId) throw new Error('Username ya en uso')
  }

  await user.update({ name, username })

  const updated = user.toJSON()
  delete updated.password
  return updated
}

export const changePassword = async (userId, currentPassword, newPassword) => {

  const user = await User.findByPk(userId)

  if (!user) {
    throw new Error('Usuario no encontrado')
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password)

  if (!isMatch) {
    throw new Error('Contraseña actual incorrecta')
  }

  const newHashedPassword = await hashPassword(newPassword)

  await user.update({ password: newHashedPassword })

  return { message: 'Contraseña actualizada correctamente' }
}
