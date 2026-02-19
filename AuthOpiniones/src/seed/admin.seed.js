import { User, Role } from '../models/index.js'
import { hashPassword } from '../../helpers/hash-password.js'

export const seedAdminGeneral = async () => {
  const adminRole = await Role.findOne({ 
    where: { 
      name: 'ADMIN' } 
  })

  const exists = await User.findOne({
    where: { email: 'admin@kinalvox.com' }
  })

  if (!exists) {
    const hashedPassword = await hashPassword('Admin123!')

    await User.create({
      name: 'Kinal-Vox Admin',
      username: 'KinalVoxAdmin',
      email: 'admin@kinalvox.com',
      password: hashedPassword,
      roleId: adminRole.id,
      isActive: true
    })

    console.log('ADMIN creado automáticamente')
  }
}
